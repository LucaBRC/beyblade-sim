// claude---(ajustes)
// A rota dos perfis da janela de ajustes (POST /__painel/perfil): grava só em data/tuning/perfis/ de uma pasta temporária,
// aceita qualquer chave calibrável do catálogo e recusa chave fora dele, faixa, nome com `..`/barra e perfil inexistente.
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import type { Server } from 'node:http';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { validarModulos } from '../../src/content/carregar.ts';
import { listarParametros } from '../../src/content/parametros.ts';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';
import { ativarPerfil, gravarPerfil } from '../../src/tools/painel/perfis.ts';
import { tratarPerfil } from '../../src/tools/painel/rota-perfil.ts';

const catalogo = listarParametros(await carregarDadosNode());
const faixa = (k: string): { min: number; max: number } => catalogo.find((p) => p.chave === k)!.faixa!;
const RF = 'tips.rf.atrito', AR = 'arcade.giro.ar', LAB = 'estadios.lab-padrao.parede.espessura';

let raiz = '';
const pasta = (): string => join(raiz, 'data', 'tuning', 'perfis');
beforeEach(() => {
  raiz = mkdtempSync(join(tmpdir(), 'perfil-'));
  mkdirSync(join(raiz, 'data', 'tuning'), { recursive: true });
  writeFileSync(join(raiz, 'data', 'tuning', 'arcade.ts'), "export default { 'arcade.giro.ar': 0.6 };\n");
});
afterEach(() => rmSync(raiz, { recursive: true, force: true }));

describe('gravarPerfil e ativarPerfil (sem HTTP)', () => {
  it('grava qualquer chave calibrável (até as que não têm arquivo de tuning) e o arquivo volta igual pelo import', async () => {
    const valores = { [RF]: 0.95, [AR]: 0.45, [LAB]: (faixa(LAB).min + faixa(LAB).max) / 2 };
    expect(gravarPerfil(raiz, catalogo, 'teste-stamina', valores)).toEqual({ ok: true, arquivo: 'data/tuning/perfis/teste-stamina.ts', chaves: 3 });
    const mod = (await import(pathToFileURL(join(pasta(), 'teste-stamina.ts')).href)) as { default: Record<string, number> };
    expect(mod.default).toEqual(valores);
    expect(readFileSync(join(raiz, 'data', 'tuning', 'arcade.ts'), 'utf8')).toContain("'arcade.giro.ar': 0.6"); // o tuning não muda
  });

  it('o arquivo gravado passa pelo validarModulos como perfil, não como tuning', async () => {
    gravarPerfil(raiz, catalogo, 'wbo', { [RF]: 0.9 });
    ativarPerfil(raiz, 'wbo');
    const mods: Record<string, unknown> = {};
    for (const f of readdirSync(pasta())) mods[`data/tuning/perfis/${f}`] = await import(pathToFileURL(join(pasta(), f)).href);
    const d = validarModulos(mods);
    expect(d.erros).toEqual([]);
    expect(d.perfis.get('wbo')).toEqual({ [RF]: 0.9 });
    expect(d.perfilAtivo).toBe('wbo');
    expect(d.tuning).toEqual({});
  });

  it('recusa chave fora do catálogo, número cru, medida, valor fora da faixa ou não finito, e não grava nada', () => {
    const ruins: [Record<string, unknown>, string][] = [
      [{ 'tips.rf.inventada': 1 }, 'não existe no catálogo'],
      [{ 'regras.pontosParaVencer': 3 }, 'não recebe tuning'],
      [{ [RF]: faixa(RF).max * 2 }, 'fora da faixa'],
      [{ [RF]: Number.NaN }, 'não é um número finito'],
      [{ [RF]: '0.5' }, 'não é um número finito'],
    ];
    for (const [valores, motivo] of ruins) {
      const r = gravarPerfil(raiz, catalogo, 'x', valores);
      expect(r.ok).toBe(false);
      if (!r.ok) expect(r.erro).toContain(motivo);
    }
    expect(existsSync(pasta())).toBe(false);
  });

  it('recusa nome de arquivo inválido (.., barra, contrabarra, ponto, maiúscula, _ativo, nul) sem escrever fora da pasta', () => {
    for (const nome of ['..', '../fora', '..\\fora', 'a/b', 'a.b', 'Teste', '_ativo', 'nul', '', 42]) {
      expect(gravarPerfil(raiz, catalogo, nome, { [RF]: 0.9 }).ok, String(nome)).toBe(false);
      expect(ativarPerfil(raiz, nome).ok, String(nome)).toBe(false);
    }
    expect(readdirSync(join(raiz, 'data', 'tuning'))).toEqual(['arcade.ts']);
    expect(readdirSync(raiz)).toEqual(['data']);
  });

  it('ativar: só perfil que existe; null desliga', () => {
    expect(ativarPerfil(raiz, 'sumido').ok).toBe(false);
    gravarPerfil(raiz, catalogo, 'a', {});
    expect(ativarPerfil(raiz, 'a').ok).toBe(true);
    expect(readFileSync(join(pasta(), '_ativo.ts'), 'utf8')).toContain("nome: 'a'");
    expect(ativarPerfil(raiz, null).ok).toBe(true);
    expect(readFileSync(join(pasta(), '_ativo.ts'), 'utf8')).toContain('nome: null');
  });
});

describe('POST /__painel/perfil', () => {
  let servidor: Server;
  let url = '';
  const gravados: string[] = [];
  beforeEach(async () => {
    gravados.length = 0;
    servidor = createServer((req, res) => { void tratarPerfil(req, res, { raiz, catalogo: async () => catalogo, aoGravar: (a) => { gravados.push(a); } }); });
    await new Promise<void>((ok) => servidor.listen(0, '127.0.0.1', ok));
    url = `http://127.0.0.1:${(servidor.address() as { port: number }).port}/`;
  });
  afterEach(async () => { await new Promise<void>((ok) => servidor.close(() => ok())); });
  const pedir = async (corpo: unknown, init: RequestInit = {}): Promise<{ status: number; corpo: { ok: boolean; erro?: string } }> => {
    const r = await fetch(url, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(corpo), ...init });
    return { status: r.status, corpo: (await r.json()) as never };
  };

  it('grava e ativa (200) e avisa o plugin de cada arquivo (para segurar o recarregamento)', async () => {
    expect((await pedir({ acao: 'gravar', nome: 'p1', valores: { [AR]: 0.3 } })).status).toBe(200);
    expect((await pedir({ acao: 'ativar', nome: 'p1' })).status).toBe(200);
    expect(gravados).toEqual(['data/tuning/perfis/p1.ts', 'data/tuning/perfis/_ativo.ts']);
  });

  it('422 para chave fora do catálogo e nome inválido; 400 sem acao; 405 GET; 415 sem JSON; 403 de outra origem', async () => {
    expect((await pedir({ acao: 'gravar', nome: 'p1', valores: { 'nada.disso': 1 } })).status).toBe(422);
    expect((await pedir({ acao: 'gravar', nome: '../p1', valores: {} })).status).toBe(422);
    expect((await pedir({ nome: 'p1' })).status).toBe(400);
    expect((await fetch(url)).status).toBe(405);
    expect((await pedir({}, { headers: { 'content-type': 'text/plain' } })).status).toBe(415);
    expect(
      (await pedir({ acao: 'ativar', nome: null }, { headers: { 'content-type': 'application/json', origin: 'http://malicioso.example' } })).status
    ).toBe(403);
    expect(gravados).toEqual([]);
  });

  it('um perfil com todas as chaves calibráveis cabe no corpo', async () => {
    const todas = Object.fromEntries(catalogo.filter((p) => p.calibravel && p.faixa).map((p) => [p.chave, p.valor]));
    const r = await pedir({ acao: 'gravar', nome: 'tudo', valores: todas });
    expect(r.corpo.erro).toBeUndefined();
    expect(r.status).toBe(200);
  });
});
