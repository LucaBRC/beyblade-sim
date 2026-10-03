// claude---(painel)
// Não depende do tuning real de data/ (o próprio Salvar o muda): cada teste escreve o seu arquivo numa pasta temporária.
import { mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import type { Server } from 'node:http';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { listarParametros } from '../../src/content/parametros.ts';
import type { Parametro } from '../../src/content/parametros.ts';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';
import { MAX_CORPO, origemLocal, tratarSalvar } from '../../src/tools/painel/rota-salvar.ts';
import { salvarTuning } from '../../src/tools/painel/salvar.ts';

const dados = await carregarDadosNode();
const catalogo: Parametro[] = listarParametros(dados);
const faixaDe = (chave: string): { min: number; max: number } => catalogo.find((p) => p.chave === chave)!.faixa!;
const ALTURA = 'estadios.bb10.crista.altura';
const OUTRA = 'fisica.arFormato';
const ARQ = 'fixture.ts';
const NL = /\r?\n/;
const meio = (chave: string): number => { const f = faixaDe(chave); return (f.min + f.max) / 2; };
const FIXTURE = [
  '// fixture do teste: não é o tuning real',
  'export default {',
  `  '${ALTURA}': 0.0021, // fonte: nota qualquer (2,1 mm)`,
  `  '${OUTRA}': 2.5, // outra chave, não pode mudar`,
  '};',
  '',
].join('\n');

let raiz = '';
const arquivo = (nome = ARQ): string => readFileSync(join(raiz, 'data', 'tuning', nome), 'utf8');
const escrever = (texto: string, nome = ARQ): void => writeFileSync(join(raiz, 'data', 'tuning', nome), texto, 'utf8');
beforeEach(() => {
  raiz = mkdtempSync(join(tmpdir(), 'painel-'));
  mkdirSync(join(raiz, 'data', 'tuning'), { recursive: true });
  escrever(FIXTURE);
});
afterEach(() => rmSync(raiz, { recursive: true, force: true }));

describe('salvarTuning (a lógica do Salvar, sem HTTP)', () => {
  it('chave existente dentro da faixa: reescreve só a linha dela, com comentário e o resto do arquivo intactos', () => {
    const valor = meio(ALTURA);
    expect(salvarTuning(raiz, catalogo, ALTURA, valor)).toEqual({ ok: true, chave: ALTURA, valor, arquivo: `data/tuning/${ARQ}` });
    const A = FIXTURE.split('\n'), D = arquivo().split('\n');
    expect(D.length).toBe(A.length);
    const mudadas = A.map((l, i) => (l === D[i] ? -1 : i)).filter((i) => i >= 0);
    expect(mudadas.length).toBe(1);
    expect(D[mudadas[0]!]).toBe(A[mudadas[0]!]!.replace('0.0021,', `${valor},`));
    expect(arquivo()).toContain('// fonte: nota qualquer (2,1 mm)');
    expect(arquivo()).toContain(`'${OUTRA}': 2.5, // outra chave`);
  });

  it('as chaves novas da crista (flancoDentro, flancoFora) salvam num fixture que copia o formato do tuning real, sem tocar no real', () => {
    const copia = readFileSync(fileURLToPath(new URL('../../data/tuning/crista-bb10.ts', import.meta.url)), 'utf8');
    rmSync(join(raiz, 'data', 'tuning', ARQ)); // o fixture padrão também tem a chave da altura e ganharia (ordem alfabética)
    escrever(copia, 'crista-bb10.ts');
    const antes = arquivo('crista-bb10.ts');
    for (const sufixo of ['flancoDentro', 'flancoFora', 'altura']) {
      const chave = `estadios.bb10.crista.${sufixo}`;
      expect(catalogo.find((p) => p.chave === chave)?.calibravel, chave).toBe(true);
      const valor = meio(chave);
      expect(salvarTuning(raiz, catalogo, chave, valor), chave).toMatchObject({ ok: true, valor, arquivo: 'data/tuning/crista-bb10.ts' });
      const linha = arquivo('crista-bb10.ts').split(NL).find((l) => l.includes(`'${chave}'`))!;
      expect(linha.startsWith(`  '${chave}': ${valor},`), linha).toBe(true);
      expect(linha).toContain('//'); // o comentário da linha continua lá
    }
    expect(arquivo('crista-bb10.ts').split(NL).length).toBe(antes.split(NL).length);
    expect(readFileSync(fileURLToPath(new URL('../../data/tuning/crista-bb10.ts', import.meta.url)), 'utf8')).toBe(copia); // o real não mudou
  });

  it('o arquivo salvo carrega e dá o valor novo como efetivo (a ida e volta pelo Node)', async () => {
    const f = faixaDe(ALTURA);
    const valor = f.min + (f.max - f.min) * 0.3;
    expect(salvarTuning(raiz, catalogo, ALTURA, valor).ok).toBe(true);
    writeFileSync(join(raiz, 'tmp.mjs'), arquivo(), 'utf8'); // o próprio arquivo salvo, comentários e tudo
    const mod = (await import(/* @vite-ignore */ pathToFileURL(join(raiz, 'tmp.mjs')).href)) as { default: Record<string, number> };
    expect(mod.default[ALTURA]).toBe(valor);
    expect(mod.default[OUTRA]).toBe(2.5);
  });

  it('valor fora da faixa (inclusive negativo) é recusado, sem tolerância, e o arquivo não muda', () => {
    const f = faixaDe(ALTURA);
    for (const v of [f.min - 1e-12, f.max + 1e-12, 0, -1, -f.min, 1e9]) {
      const r = salvarTuning(raiz, catalogo, ALTURA, v);
      expect(r.ok).toBe(false);
      expect(r.ok ? '' : r.erro).toContain('fora da faixa');
    }
    expect(arquivo()).toBe(FIXTURE);
    expect(salvarTuning(raiz, catalogo, ALTURA, f.min).ok).toBe(true); // os extremos valem
    expect(salvarTuning(raiz, catalogo, ALTURA, f.max).ok).toBe(true);
  });

  it('chave que não existe no catálogo, só leitura, valor que não é número: recusados', () => {
    expect(salvarTuning(raiz, catalogo, 'estadios.bb10.nao.existe', 1)).toMatchObject({ ok: false, erro: expect.stringContaining('não existe no catálogo') });
    expect(salvarTuning(raiz, catalogo, 'regras.pontosParaVencer', 5)).toMatchObject({ ok: false, erro: expect.stringContaining('só leitura') });
    expect(salvarTuning(raiz, catalogo, 'estadios.bb10.escala', 1)).toMatchObject({ ok: false });
    for (const v of ['0.003', null, NaN, Infinity, undefined]) expect(salvarTuning(raiz, catalogo, ALTURA, v).ok).toBe(false);
    expect(salvarTuning(raiz, catalogo, 42, 0.003).ok).toBe(false);
    expect(salvarTuning(raiz, catalogo, '', 0.003).ok).toBe(false);
    expect(arquivo()).toBe(FIXTURE);
  });

  it('chave do catálogo sem arquivo de tuning: recusa dizendo qual seria, e não cria arquivo', () => {
    const chave = 'fisica.restituicao';
    const r = salvarTuning(raiz, catalogo, chave, meio(chave));
    expect(r).toMatchObject({ ok: false, sugerido: 'data/tuning/fisica.ts' });
    expect(r.ok ? '' : r.erro).toContain('data/tuning/fisica.ts');
    expect(readdirSync(join(raiz, 'data', 'tuning'))).toEqual([ARQ]);
  });

  it('chave que só aparece dentro de um comentário de bloco conta como ausente: recusa e não mexe no comentário', () => {
    escrever(`/*\n  '${ALTURA}': 0.0021,\n*/\nexport default {\n};\n`);
    const antes = arquivo();
    expect(salvarTuning(raiz, catalogo, ALTURA, meio(ALTURA))).toMatchObject({ ok: false, sugerido: expect.stringContaining('data/tuning/') });
    expect(arquivo()).toBe(antes);
  });

  it('chave que é prefixo de outra não pega a outra (a.b contra a.bc), com e sem aspas', () => {
    escrever(`export default {\n  '${ALTURA}c': 0.5,\n  '${ALTURA}': 0.0021,\n};\n`);
    expect(salvarTuning(raiz, catalogo, ALTURA, meio(ALTURA)).ok).toBe(true);
    expect(arquivo()).toContain(`'${ALTURA}c': 0.5,`);
    escrever(`export default {\n  '${ALTURA}c': 0.5,\n};\n`);
    expect(salvarTuning(raiz, catalogo, ALTURA, meio(ALTURA))).toMatchObject({ ok: false, sugerido: expect.any(String) });
    expect(arquivo()).toContain(`'${ALTURA}c': 0.5,`);
  });

  it('com dois arquivos com a mesma chave, grava no que ganha (o último em ordem alfabética, como em validarModulos)', () => {
    escrever(`export default {\n  '${ALTURA}': 0.003, // zz\n};\n`, 'zz.ts');
    expect(salvarTuning(raiz, catalogo, ALTURA, meio(ALTURA))).toMatchObject({ ok: true, arquivo: 'data/tuning/zz.ts' });
    expect(arquivo()).toBe(FIXTURE);
    expect(arquivo('zz.ts')).toContain('// zz');
  });

  it('chave cujo valor no arquivo é uma conta (não literal) é recusada com o nome do arquivo', () => {
    escrever(`export default {\n  '${ALTURA}': 2.12 / 1000,\n};\n`);
    const r = salvarTuning(raiz, catalogo, ALTURA, meio(ALTURA));
    expect(r.ok).toBe(false);
    expect(r.ok ? '' : r.erro).toContain(`data/tuning/${ARQ}`);
  });
});

describe('a rota só atende o próprio navegador local', () => {
  const req = (ip: string, headers: Record<string, string> = {}) => ({ headers, socket: { remoteAddress: ip } }) as never;
  it('loopback sem Origin ou com Origin igual ao Host passa; outro IP ou outra origem não', () => {
    expect(origemLocal(req('127.0.0.1', { host: 'localhost:5192' }))).toBeNull();
    expect(origemLocal(req('::1', { host: 'localhost:5192', origin: 'http://localhost:5192' }))).toBeNull();
    expect(origemLocal(req('::ffff:127.0.0.1', { host: 'localhost:5192' }))).toBeNull();
    expect(origemLocal(req('192.168.0.9', { host: 'localhost:5192' }))).toContain('localhost');
    expect(origemLocal(req('127.0.0.1', { host: 'localhost:5192', origin: 'https://pagina-qualquer.com' }))).toContain('origem');
  });
});

describe('os códigos HTTP do manipulador (servidor de verdade em localhost, sem o Vite)', () => {
  let servidor: Server;
  let url = '';
  const gravados: string[] = [];
  beforeEach(async () => {
    gravados.length = 0;
    servidor = createServer((req, res) => {
      void tratarSalvar(req, res, { raiz, catalogo: async () => catalogo, aoGravar: async (a) => { gravados.push(a); return 'teste'; } });
    });
    await new Promise<void>((ok) => servidor.listen(0, '127.0.0.1', ok));
    url = `http://127.0.0.1:${(servidor.address() as { port: number }).port}/`;
  });
  afterEach(async () => { await new Promise<void>((ok) => servidor.close(() => ok())); });

  const pedir = async (init: RequestInit): Promise<{ status: number; corpo: { ok: boolean; erro?: string; catalogo?: string } }> => {
    const r = await fetch(url, init);
    return { status: r.status, corpo: (await r.json()) as never };
  };
  const json = (corpo: string): RequestInit => ({ method: 'POST', headers: { 'content-type': 'application/json' }, body: corpo });

  it('200 grava e avisa o gancho; 422 recusa o pedido (faixa, chave, sem arquivo) sem gravar', async () => {
    const ok = await pedir(json(JSON.stringify({ chave: ALTURA, valor: meio(ALTURA) })));
    expect(ok).toMatchObject({ status: 200, corpo: { ok: true, catalogo: 'teste' } });
    expect(gravados).toEqual([`data/tuning/${ARQ}`]);
    const depois = arquivo();
    for (const pedido of [{ chave: ALTURA, valor: 1 }, { chave: 'x.y', valor: 1 }, { chave: 'fisica.restituicao', valor: 0.25 }, { chave: ALTURA, valor: -0.002 }]) {
      const r = await pedir(json(JSON.stringify(pedido)));
      expect(r.status).toBe(422);
      expect(r.corpo.ok).toBe(false);
    }
    expect(gravados.length).toBe(1);
    expect(arquivo()).toBe(depois);
  });

  it('405 para o que não é POST; 415 para o que não é JSON', async () => {
    expect((await pedir({ method: 'GET' })).status).toBe(405);
    expect((await pedir({ method: 'PUT', headers: { 'content-type': 'application/json' }, body: '{}' })).status).toBe(405);
    expect((await pedir({ method: 'POST', headers: { 'content-type': 'text/plain' }, body: '{}' })).status).toBe(415);
  });

  it('400 com mensagem clara para JSON inválido, corpo que não é objeto e corpo grande demais (nunca 500)', async () => {
    for (const corpo of ['{nao e json', 'null', '42', '"texto"', '[1,2]', '[]']) {
      const r = await pedir(json(corpo));
      expect(r.status, corpo).toBe(400);
      expect(r.corpo.erro).toMatch(/JSON/);
    }
    const grande = await pedir(json(JSON.stringify({ chave: 'x'.repeat(MAX_CORPO + 10), valor: 1 })));
    expect(grande).toMatchObject({ status: 400, corpo: { ok: false, erro: expect.stringContaining('maior que') } });
    expect(gravados).toEqual([]);
    expect(arquivo()).toBe(FIXTURE);
  });

  it('objeto sem chave ou valor cai na validação (422), não em erro nosso', async () => {
    expect((await pedir(json('{}'))).status).toBe(422);
    expect((await pedir(json('{"chave":"' + ALTURA + '"}'))).status).toBe(422);
  });
});
