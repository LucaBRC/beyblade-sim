// claude---(painel)
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { listarParametros } from '../../src/content/parametros.ts';
import type { Parametro } from '../../src/content/parametros.ts';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';
import { origemLocal } from '../../src/tools/painel/plugin-vite.ts';
import { salvarTuning } from '../../src/tools/painel/salvar.ts';

const dados = await carregarDadosNode();
const catalogo: Parametro[] = listarParametros(dados);
const faixaDe = (chave: string): { min: number; max: number } => catalogo.find((p) => p.chave === chave)!.faixa!;
const ALTURA = 'estadios.bb10.crista.altura';
const ARQ = 'crista-bb10.ts';
const REAL = fileURLToPath(new URL(`../../data/tuning/${ARQ}`, import.meta.url));

let raiz = '';
const arquivo = (nome = ARQ): string => readFileSync(join(raiz, 'data', 'tuning', nome), 'utf8');
beforeEach(() => {
  raiz = mkdtempSync(join(tmpdir(), 'painel-'));
  mkdirSync(join(raiz, 'data', 'tuning'), { recursive: true });
  copyFileSync(REAL, join(raiz, 'data', 'tuning', ARQ));
});
afterEach(() => rmSync(raiz, { recursive: true, force: true }));

describe('salvarTuning (a lógica do Salvar, sem HTTP)', () => {
  it('chave existente dentro da faixa: reescreve só a linha dela, com comentário e o resto do arquivo intactos', () => {
    const antes = arquivo();
    const f = faixaDe(ALTURA);
    const valor = (f.min + f.max) / 2;
    expect(salvarTuning(raiz, catalogo, ALTURA, valor)).toEqual({ ok: true, chave: ALTURA, valor, arquivo: `data/tuning/${ARQ}` });
    const depois = arquivo();
    const A = antes.split('\n'), D = depois.split('\n');
    expect(D.length).toBe(A.length);
    const mudadas = A.map((l, i) => (l === D[i] ? -1 : i)).filter((i) => i >= 0);
    expect(mudadas.length).toBe(1);
    expect(D[mudadas[0]!]).toBe(A[mudadas[0]!]!.replace('0.00212,', `${valor},`));
    expect(depois).toContain('// WBO (resumo da busca): 2,12 mm');
    expect(depois).toContain('0.006'); // a outra chave
  });

  it('o arquivo salvo carrega e dá o valor novo como efetivo (a ida e volta pelo Node)', async () => {
    const f = faixaDe(ALTURA);
    const valor = f.min + (f.max - f.min) * 0.3;
    expect(salvarTuning(raiz, catalogo, ALTURA, valor).ok).toBe(true);
    writeFileSync(join(raiz, 'tmp.mjs'), arquivo(), 'utf8'); // o próprio arquivo salvo, comentários e tudo
    const mod = (await import(/* @vite-ignore */ pathToFileURL(join(raiz, 'tmp.mjs')).href)) as { default: Record<string, number> };
    expect(mod.default[ALTURA]).toBe(valor);
  });

  it('valor fora da faixa é recusado (sem tolerância) e o arquivo não muda', () => {
    const antes = arquivo();
    const f = faixaDe(ALTURA);
    for (const v of [f.min - 1e-12, f.max + 1e-12, 0, -1, 1e9]) {
      const r = salvarTuning(raiz, catalogo, ALTURA, v);
      expect(r.ok).toBe(false);
      expect(r.ok ? '' : r.erro).toContain('fora da faixa');
    }
    expect(arquivo()).toBe(antes);
    expect(salvarTuning(raiz, catalogo, ALTURA, f.min).ok).toBe(true); // os extremos valem
    expect(salvarTuning(raiz, catalogo, ALTURA, f.max).ok).toBe(true);
  });

  it('chave que não existe no catálogo, só leitura, valor que não é número: recusados', () => {
    const antes = arquivo();
    expect(salvarTuning(raiz, catalogo, 'estadios.bb10.nao.existe', 1)).toMatchObject({ ok: false, erro: expect.stringContaining('não existe no catálogo') });
    expect(salvarTuning(raiz, catalogo, 'regras.pontosParaVencer', 5)).toMatchObject({ ok: false, erro: expect.stringContaining('só leitura') });
    expect(salvarTuning(raiz, catalogo, 'estadios.bb10.escala', 1)).toMatchObject({ ok: false });
    for (const v of ['0.003', null, NaN, Infinity, undefined]) expect(salvarTuning(raiz, catalogo, ALTURA, v).ok).toBe(false);
    expect(salvarTuning(raiz, catalogo, 42, 0.003).ok).toBe(false);
    expect(salvarTuning(raiz, catalogo, '', 0.003).ok).toBe(false);
    expect(arquivo()).toBe(antes);
  });

  it('chave do catálogo sem arquivo de tuning: recusa dizendo qual seria, e não cria arquivo', () => {
    const chave = 'fisica.restituicao';
    const f = faixaDe(chave);
    const r = salvarTuning(raiz, catalogo, chave, (f.min + f.max) / 2);
    expect(r).toMatchObject({ ok: false, sugerido: 'data/tuning/fisica.ts' });
    expect(r.ok ? '' : r.erro).toContain('data/tuning/fisica.ts');
    expect(readdirSync(join(raiz, 'data', 'tuning'))).toEqual([ARQ]);
  });

  it('com dois arquivos com a mesma chave, grava no que ganha (o último em ordem alfabética, como em validarModulos)', () => {
    writeFileSync(join(raiz, 'data', 'tuning', 'zz.ts'), `export default {\n  '${ALTURA}': 0.003, // zz\n};\n`, 'utf8');
    const a = arquivo(), f = faixaDe(ALTURA);
    expect(salvarTuning(raiz, catalogo, ALTURA, (f.min + f.max) / 2)).toMatchObject({ ok: true, arquivo: 'data/tuning/zz.ts' });
    expect(arquivo()).toBe(a);
    expect(arquivo('zz.ts')).toContain('// zz');
  });

  it('chave cujo valor no arquivo é uma conta (não literal) é recusada com o nome do arquivo', () => {
    writeFileSync(join(raiz, 'data', 'tuning', ARQ), `export default {\n  '${ALTURA}': 2.12 / 1000,\n};\n`, 'utf8');
    const f = faixaDe(ALTURA);
    const r = salvarTuning(raiz, catalogo, ALTURA, (f.min + f.max) / 2);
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
