// claude---(realista-custom)
// O 4º preset: começa igual ao Realista, o Salvar guarda só nele (localStorage), sobrevive a "reabrir" e o Restaurar padrão apaga.
import { describe, it, expect } from 'vitest';
import { arcadeDoPreset } from '../../src/content/presets-arcade.ts';
import { listarParametros } from '../../src/content/parametros.ts';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';
import * as P from '../../src/tools/painel-arcade/protocolo.ts';
import type { Mensagem } from '../../src/tools/painel-arcade/protocolo.ts';
import { CanalArcade } from '../../src/tools/visao/canal-arcade.ts';
import type { PainelDoCanal } from '../../src/tools/visao/canal-arcade.ts';
import { CHAVE_CUSTOM } from '../../src/tools/visao/custom-guardado.ts';
import { CHAVE_PRESET } from '../../src/tools/visao/preset-guardado.ts';

const dados = await carregarDadosNode();
const catalogo = listarParametros(dados); // claude---(testes-camadas) o catálogo uma vez por arquivo (compilar os beys custa ~3 s)
const ids = [...dados.beys.keys()].sort();
const memoria = () => {
  const mapa = new Map<string, string>(); return { mapa, getItem: (k: string) => mapa.get(k) ?? null, setItem: (k: string, v: string) => { mapa.set(k, v); } };
};

function montar(g = memoria()) {
  const noF1 = new Map<string, number>(), salvosF1: string[][] = [];
  const painel: PainelDoCanal = {
    mudar: (k, v) => { noF1.set(k, v); return true; }, valorDe: (k) => noF1.get(k) ?? 0.77, alterada: (k) => noF1.has(k),
    salvar: async (filtro = () => true) => { salvosF1.push([...noF1.keys()].filter((k) => filtro(k))); return 'salvo'; }, digitando: () => false,
  };
  const enviadas: Mensagem[] = [];
  const canal = { postMessage: (m: unknown) => { enviadas.push(P.lerMensagem(m)!); }, onmessage: null as ((e: { data: unknown }) => void) | null };
  const c = new CanalArcade({ painel, ids, indices: [0, 1], lancar: () => {}, semente: () => 1, replay: () => false }, dados, canal, g, catalogo);
  const texto = () => { const e = [...enviadas].reverse().find((m) => m.tipo === 'salvou'); return e?.tipo === 'salvou' ? e.texto : ''; };
  return { c, g, noF1, salvosF1, texto };
}

describe('Realista custom', () => {
  it('começa idêntico ao Realista; o Salvar guarda só nele e sobrevive a reabrir; Restaurar apaga', async () => {
    const t = montar();
    await t.c.tratar(P.preset('realista-custom'));
    expect(t.g.mapa.get(CHAVE_PRESET)).toBe('realista-custom');
    expect(t.c.arcade()).toEqual(arcadeDoPreset(dados, 'realista')); // primeira vez = o Realista
    await t.c.tratar(P.mudar('arcade.choque.forca', 60));
    await t.c.tratar(P.salvar());
    expect(t.texto()).toContain('só no Realista custom');
    expect(t.salvosF1).toEqual([]); // não foi ao /__painel/salvar (o padrão do jogo)
    expect(t.noF1.size).toBe(0); // e o F1 (Arcade) não foi tocado
    expect(JSON.parse(t.g.mapa.get(CHAVE_CUSTOM)!)).toEqual({ 'arcade.choque.forca': 60 });

    const reaberto = montar(t.g); // fechou e abriu o app: o preset e o salvo voltam
    expect(reaberto.c.arcade()!.regras.forcaChoque).toBe(60);
    await reaberto.c.tratar(P.preset('realista')); // o Realista de verdade não mudou
    expect(reaberto.c.arcade()!.regras.forcaChoque).toBe(75);
    await reaberto.c.tratar(P.preset('realista-custom')); // e voltar ao custom traz o salvo
    expect(reaberto.c.arcade()!.regras.forcaChoque).toBe(60);

    await reaberto.c.tratar(P.restaurarCustom());
    expect(reaberto.c.arcade()).toEqual(arcadeDoPreset(dados, 'realista'));
    expect(reaberto.g.mapa.get(CHAVE_CUSTOM)).toBe('{}');
    expect(montar(reaberto.g).c.arcade()).toEqual(arcadeDoPreset(dados, 'realista'));
  });

  it('sem salvar, escolher de novo descarta; B cicla Arcade, Realista, custom; guarda estranha = Realista puro', async () => {
    const t = montar();
    await t.c.tratar(P.preset('realista-custom'));
    await t.c.tratar(P.mudar('arcade.choque.forca', 60));
    await t.c.tratar(P.preset('realista-custom'));
    expect(t.c.arcade()!.regras.forcaChoque).toBe(75);
    expect((['arcade', 'realista', 'realista-custom'] as const).map(P.proximoPreset)).toEqual(['realista', 'realista-custom', 'arcade']);
    const g = memoria(); g.mapa.set(CHAVE_PRESET, 'realista-custom'); g.mapa.set(CHAVE_CUSTOM, '{"arcade.choque.forca":"lixo","nao.existe":1}');
    expect(montar(g).c.arcade()).toEqual(arcadeDoPreset(dados, 'realista'));
    expect(P.lerMensagem(JSON.parse(JSON.stringify(P.restaurarCustom())))).toEqual(P.restaurarCustom());
  });
});
