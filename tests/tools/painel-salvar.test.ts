// claude---(painel) // claude---(faxina) dividido em mais de um arquivo
// Não depende do tuning real de data/ (o próprio Salvar o muda): cada teste escreve o seu arquivo numa pasta temporária.
import { mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { describe, expect, it } from 'vitest';
import { origemLocal } from '../../src/tools/painel/rota-salvar.ts';
import { salvarTuning } from '../../src/tools/painel/salvar.ts';
import { ALTURA, ARQ, FIXTURE, NL, OUTRA, catalogo, faixaDe, meio, usarPasta } from './painel-salvar-base.ts';

const pasta = usarPasta();
const { arquivo, escrever } = pasta;

describe('salvarTuning (a lógica do Salvar, sem HTTP)', () => {
  it('chave existente dentro da faixa: reescreve só a linha dela, com comentário e o resto do arquivo intactos', () => {
    const valor = meio(ALTURA);
    expect(salvarTuning(pasta.raiz, catalogo, ALTURA, valor)).toEqual({ ok: true, chave: ALTURA, valor, arquivo: `data/tuning/${ARQ}` });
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
    rmSync(join(pasta.raiz, 'data', 'tuning', ARQ)); // o fixture padrão também tem a chave da altura e ganharia (ordem alfabética)
    escrever(copia, 'crista-bb10.ts');
    const antes = arquivo('crista-bb10.ts');
    for (const sufixo of ['flancoDentro', 'flancoFora', 'altura']) {
      const chave = `estadios.bb10.crista.${sufixo}`;
      expect(catalogo.find((p) => p.chave === chave)?.calibravel, chave).toBe(true);
      const valor = meio(chave);
      expect(salvarTuning(pasta.raiz, catalogo, chave, valor), chave).toMatchObject({ ok: true, valor, arquivo: 'data/tuning/crista-bb10.ts' });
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
    expect(salvarTuning(pasta.raiz, catalogo, ALTURA, valor).ok).toBe(true);
    writeFileSync(join(pasta.raiz, 'tmp.mjs'), arquivo(), 'utf8'); // o próprio arquivo salvo, comentários e tudo
    const mod = (await import(/* @vite-ignore */ pathToFileURL(join(pasta.raiz, 'tmp.mjs')).href)) as { default: Record<string, number> };
    expect(mod.default[ALTURA]).toBe(valor);
    expect(mod.default[OUTRA]).toBe(2.5);
  });

  it('valor fora da faixa (inclusive negativo) é recusado, sem tolerância, e o arquivo não muda', () => {
    const f = faixaDe(ALTURA);
    for (const v of [f.min - 1e-12, f.max + 1e-12, 0, -1, -f.min, 1e9]) {
      const r = salvarTuning(pasta.raiz, catalogo, ALTURA, v);
      expect(r.ok).toBe(false);
      expect(r.ok ? '' : r.erro).toContain('fora da faixa');
    }
    expect(arquivo()).toBe(FIXTURE);
    expect(salvarTuning(pasta.raiz, catalogo, ALTURA, f.min).ok).toBe(true); // os extremos valem
    expect(salvarTuning(pasta.raiz, catalogo, ALTURA, f.max).ok).toBe(true);
  });

  it('chave que não existe no catálogo, só leitura, valor que não é número: recusados', () => {
    expect(salvarTuning(pasta.raiz, catalogo, 'estadios.bb10.nao.existe', 1)).toMatchObject(
      { ok: false, erro: expect.stringContaining('não existe no catálogo') }
    );
    expect(salvarTuning(pasta.raiz, catalogo, 'regras.pontosParaVencer', 5)).toMatchObject({ ok: false, erro: expect.stringContaining('só leitura') });
    expect(salvarTuning(pasta.raiz, catalogo, 'estadios.bb10.escala', 1)).toMatchObject({ ok: false });
    for (const v of ['0.003', null, NaN, Infinity, undefined]) expect(salvarTuning(pasta.raiz, catalogo, ALTURA, v).ok).toBe(false);
    expect(salvarTuning(pasta.raiz, catalogo, 42, 0.003).ok).toBe(false);
    expect(salvarTuning(pasta.raiz, catalogo, '', 0.003).ok).toBe(false);
    expect(arquivo()).toBe(FIXTURE);
  });

  it('chave do catálogo sem arquivo de tuning: recusa dizendo qual seria, e não cria arquivo', () => {
    const chave = 'fisica.restituicao';
    const r = salvarTuning(pasta.raiz, catalogo, chave, meio(chave));
    expect(r).toMatchObject({ ok: false, sugerido: 'data/tuning/fisica.ts' });
    expect(r.ok ? '' : r.erro).toContain('data/tuning/fisica.ts');
    expect(readdirSync(join(pasta.raiz, 'data', 'tuning'))).toEqual([ARQ]);
  });

  it('chave que só aparece dentro de um comentário de bloco conta como ausente: recusa e não mexe no comentário', () => {
    escrever(`/*\n  '${ALTURA}': 0.0021,\n*/\nexport default {\n};\n`);
    const antes = arquivo();
    expect(salvarTuning(pasta.raiz, catalogo, ALTURA, meio(ALTURA))).toMatchObject({ ok: false, sugerido: expect.stringContaining('data/tuning/') });
    expect(arquivo()).toBe(antes);
  });

  it('chave que é prefixo de outra não pega a outra (a.b contra a.bc), com e sem aspas', () => {
    escrever(`export default {\n  '${ALTURA}c': 0.5,\n  '${ALTURA}': 0.0021,\n};\n`);
    expect(salvarTuning(pasta.raiz, catalogo, ALTURA, meio(ALTURA)).ok).toBe(true);
    expect(arquivo()).toContain(`'${ALTURA}c': 0.5,`);
    escrever(`export default {\n  '${ALTURA}c': 0.5,\n};\n`);
    expect(salvarTuning(pasta.raiz, catalogo, ALTURA, meio(ALTURA))).toMatchObject({ ok: false, sugerido: expect.any(String) });
    expect(arquivo()).toContain(`'${ALTURA}c': 0.5,`);
  });

  it('com dois arquivos com a mesma chave, grava no que ganha (o último em ordem alfabética, como em validarModulos)', () => {
    escrever(`export default {\n  '${ALTURA}': 0.003, // zz\n};\n`, 'zz.ts');
    expect(salvarTuning(pasta.raiz, catalogo, ALTURA, meio(ALTURA))).toMatchObject({ ok: true, arquivo: 'data/tuning/zz.ts' });
    expect(arquivo()).toBe(FIXTURE);
    expect(arquivo('zz.ts')).toContain('// zz');
  });

  it('chave cujo valor no arquivo é uma conta (não literal) é recusada com o nome do arquivo', () => {
    escrever(`export default {\n  '${ALTURA}': 2.12 / 1000,\n};\n`);
    const r = salvarTuning(pasta.raiz, catalogo, ALTURA, meio(ALTURA));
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
