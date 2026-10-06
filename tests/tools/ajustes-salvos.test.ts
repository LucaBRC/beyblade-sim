// claude---(salvar-exe)
// Ajustes salvos no app desktop: arquivo JSON fora do pacote (electron/ajustes.cjs), mesclagem sobre o tuning e importar.
// Tudo numa pasta temporária: nunca toca em D:\beyblade\app\dados nem em data/tuning/ de verdade.
import { createRequire } from 'node:module';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { listarParametros } from '../../src/content/parametros.ts';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';
import { mesclarSalvos } from '../../src/tools/painel/ajustes-salvos.ts';
import { importarAjustes } from '../../src/tools/painel/importar-ajustes.ts';

const { lerSalvos, salvarAjuste, limparAjustes } = createRequire(import.meta.url)('../../electron/ajustes.cjs');
const { criarResposta } = createRequire(import.meta.url)('../../electron/protocolo.cjs');
const dados = await carregarDadosNode();
const catalogo = listarParametros(dados);
const ALTURA = 'estadios.bb10.crista.altura';
const faixa = catalogo.find((p) => p.chave === ALTURA)!.faixa!;
const dentro = (faixa.min + faixa.max) / 2;

let pasta = '';
let arq = '';
beforeEach(() => { pasta = mkdtempSync(join(tmpdir(), 'ajustes-')); arq = join(pasta, 'dados', 'ajustes-salvos.json'); });
afterEach(() => rmSync(pasta, { recursive: true, force: true }));

describe('arquivo de ajustes do app', () => {
  it('sem arquivo: vazio; salvar cria a pasta e o arquivo, e a 2ª chave soma', () => {
    expect(lerSalvos(arq).valores).toEqual({});
    expect(salvarAjuste(arq, ALTURA, dentro).ok).toBe(true);
    expect(salvarAjuste(arq, 'fisica.arFormato', 2.5).ok).toBe(true);
    const lido = lerSalvos(arq);
    expect(lido.valores).toEqual({ [ALTURA]: dentro, 'fisica.arFormato': 2.5 });
    expect(Date.parse(lido.gravadoEm)).not.toBeNaN();
    expect(existsSync(`${arq}.tmp`)).toBe(false);
  });
  it('recusa chave estranha e valor que não é número finito, sem criar arquivo', () => {
    for (const [c, v] of [['', 1], ['../x', 1], ['__proto__', 1], [5, 1], [ALTURA, NaN], [ALTURA, Infinity], [ALTURA, '1'], [ALTURA, 1e13]] as const) {
      expect(salvarAjuste(arq, c as string, v as number).ok, `${String(c)} ${String(v)}`).toBe(false);
    }
    expect(existsSync(arq)).toBe(false);
  });
  it('arquivo quebrado vira vazio com aviso e é guardado como .invalido ao salvar', () => {
    mkdirSync(join(pasta, 'dados'), { recursive: true });
    writeFileSync(arq, '{ quebrado');
    expect(lerSalvos(arq).aviso).toMatch(/ilegível/);
    expect(salvarAjuste(arq, ALTURA, dentro).ok).toBe(true);
    expect(existsSync(`${arq}.invalido`)).toBe(true);
    expect(lerSalvos(arq).valores).toEqual({ [ALTURA]: dentro });
  });
  it('limpar apaga o arquivo e diz quantas chaves', () => {
    salvarAjuste(arq, ALTURA, dentro);
    expect(limparAjustes(arq).apagadas).toBe(1);
    expect(existsSync(arq)).toBe(false);
    expect(limparAjustes(arq).apagadas).toBe(0);
  });
});

describe('mesclar sobre o tuning empacotado', () => {
  it('aplica chave válida e ignora, com aviso, a que não existe, está fora da faixa ou não é número', () => {
    const r = mesclarSalvos(
      dados, { valores: { [ALTURA]: dentro, 'chave.que.sumiu': 1, 'fisica.arFormato': 'x', [`${ALTURA}`.replace('altura', 'flancoDentro')]: 99 } }
    );
    expect(r.aplicadas).toEqual([ALTURA]);
    expect(r.dados.tuning[ALTURA]).toBe(dentro);
    expect(r.avisos).toHaveLength(3);
    expect(dados.tuning[ALTURA]).not.toBe(dentro); // o original não é tocado
  });
  it('sem nada (ou lixo) devolve o mesmo Dados', () => {
    for (const bruto of [null, {}, { valores: [] }, { valores: {} }, 'x']) expect(mesclarSalvos(dados, bruto).dados).toBe(dados);
  });
});

describe('rotas do protocolo app://', () => {
  const pedir = (caminho: string, init: RequestInit = {}) =>
    criarResposta(pasta, () => undefined, arq)(new Request(`app://beyblade${caminho}`, init));
  const salvar = (corpo: unknown, extra: Record<string, string> = {}) =>
    pedir('/__painel/salvar', { method: 'POST', headers: { 'content-type': 'application/json', ...extra }, body: JSON.stringify(corpo) });
  it('salvar grava, GET /salvos devolve, limpar apaga', async () => {
    const r = await salvar({ chave: ALTURA, valor: dentro });
    expect(r.status).toBe(200);
    expect(await r.json()).toMatchObject({ ok: true, chave: ALTURA });
    const lido = await (await pedir('/__painel/salvos')).json();
    expect(lido.valores).toEqual({ [ALTURA]: dentro });
    const l = await pedir('/__painel/salvos/limpar', { method: 'POST' });
    expect((await l.json()).apagadas).toBe(1);
    expect((await (await pedir('/__painel/salvos')).json()).valores).toEqual({});
  });
  it('recusa origem de fora (403), corpo ruim (400/415/422) e método errado (405)', async () => {
    expect((await salvar({ chave: ALTURA, valor: 1 }, { origin: 'https://x.org' })).status).toBe(403);
    expect((await salvar({ chave: ALTURA, valor: 'a' })).status).toBe(422);
    expect((await salvar([1])).status).toBe(400);
    expect((await pedir('/__painel/salvar', { method: 'POST', headers: { 'content-type': 'text/plain' }, body: 'x' })).status).toBe(415);
    expect((await pedir('/__painel/salvar')).status).toBe(405);
    expect((await pedir('/__painel/salvar', { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{' })).status).toBe(400);
    expect(existsSync(arq)).toBe(false);
  });
});

describe('npm run ajustes:importar', () => {
  it('escreve em data/tuning/ pelo salvarTuning e separa mudou, igual e recusado', async () => {
    const raiz = join(pasta, 'repo');
    mkdirSync(join(raiz, 'data', 'tuning'), { recursive: true });
    const alvo = join(raiz, 'data', 'tuning', 'fixture.ts');
    writeFileSync(alvo, `export default {
  '${ALTURA}': 0.0021, // fonte: nota
};
`);
    salvarAjuste(arq, ALTURA, dentro);
    salvarAjuste(arq, 'chave.que.sumiu', 1);
    const rel = await importarAjustes(raiz, arq, catalogo);
    expect(rel.mudou).toHaveLength(1);
    expect(rel.recusado).toHaveLength(1);
    expect(readFileSync(alvo, 'utf8')).toContain(`'${ALTURA}': ${dentro}, // fonte: nota`);
    expect(existsSync(arq)).toBe(true); // o JSON do app fica
  });
});
