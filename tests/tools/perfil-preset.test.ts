// claude---(configs-livres)
// "Salvar no perfil" e "Padrão do perfil" (F1 e janela J): o perfil é o preset da tecla B, guardado no localStorage, um por preset.
import { describe, it, expect } from 'vitest';
import { listarParametros } from '../../src/content/parametros.ts';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';
import * as P from '../../src/tools/painel-arcade/protocolo.ts';
import type { Mensagem } from '../../src/tools/painel-arcade/protocolo.ts';
import { CanalArcade } from '../../src/tools/visao/canal-arcade.ts';
import type { PainelDoCanal } from '../../src/tools/visao/canal-arcade.ts';
import { chaveDoPerfil, lerPerfil } from '../../src/tools/visao/perfil-guardado.ts';

const dados = await carregarDadosNode();
const catalogo = listarParametros(dados); // claude---(testes-camadas) o catálogo uma vez por arquivo (compilar os beys custa ~3 s)
const ids = [...dados.beys.keys()].sort();
const memoria = () => {
  const mapa = new Map<string, string>(); return { mapa, getItem: (k: string) => mapa.get(k) ?? null, setItem: (k: string, v: string) => { mapa.set(k, v); } };
};

function montar(g = memoria()) {
  const noF1 = new Map<string, number>();
  const painel: PainelDoCanal = {
    mudar: (k, v) => { noF1.set(k, v); return true; }, valorDe: (k) => noF1.get(k) ?? 0.77, alterada: (k) => noF1.has(k),
    salvar: async () => 'salvo', digitando: () => false, pendentes: () => [...noF1.keys()], voltarChaves: (cs) => { for (const c of cs) noF1.delete(c); },
  };
  const enviadas: Mensagem[] = [];
  const canal = { postMessage: (m: unknown) => { enviadas.push(P.lerMensagem(m)!); }, onmessage: null as ((e: { data: unknown }) => void) | null };
  const c = new CanalArcade({ painel, ids, indices: [0, 1], lancar: () => {}, semente: () => 1, replay: () => false }, dados, canal, g, catalogo);
  const texto = () => { const e = [...enviadas].reverse().find((m) => m.tipo === 'salvou'); return e?.tipo === 'salvou' ? e.texto : ''; };
  return { c, g, noF1, texto };
}

describe('perfil por preset', () => {
  it('Arcade: Salvar no perfil guarda o F1; reabrir traz de volta; Padrão apaga e volta ao disco', async () => {
    const t = montar();
    await t.c.tratar(P.mudar('arcade.choque.forca', 60));
    await t.c.tratar(P.salvarPerfil());
    expect(t.texto()).toContain('Salvo no perfil Arcade');
    expect(lerPerfil(t.g, 'arcade')).toEqual({ 'arcade.choque.forca': 60 });
    const reaberto = montar(t.g); // fechou e abriu: o perfil Arcade volta no F1
    expect(reaberto.noF1.get('arcade.choque.forca')).toBe(60);
    await reaberto.c.tratar(P.padraoPerfil());
    expect(reaberto.texto()).toContain('voltou ao padrão');
    expect(reaberto.noF1.size).toBe(0);
    expect(lerPerfil(reaberto.g, 'arcade')).toEqual({});
    expect(montar(reaberto.g).noF1.size).toBe(0);
  });

  it('um perfil não vaza no outro: o Arcade sai do F1 ao ir para o Realista, e o Realista tem o seu', async () => {
    const t = montar();
    await t.c.tratar(P.mudar('arcade.choque.forca', 60));
    await t.c.tratar(P.salvarPerfil());
    await t.c.tratar(P.preset('realista'));
    expect(t.noF1.has('arcade.choque.forca')).toBe(false); // saiu do F1
    expect(t.c.arcade()!.regras.forcaChoque).toBe(75); // e o Realista é o de data/
    await t.c.tratar(P.mudar('arcade.choque.forca', 50));
    await t.c.tratar(P.salvarPerfil());
    expect(lerPerfil(t.g, 'realista')).toEqual({ 'arcade.choque.forca': 50 });
    expect(lerPerfil(t.g, 'arcade')).toEqual({ 'arcade.choque.forca': 60 });
    await t.c.tratar(P.preset('realista-custom'));
    expect(t.c.arcade()!.regras.forcaChoque).toBe(75);
    await t.c.tratar(P.preset('realista'));
    expect(t.c.arcade()!.regras.forcaChoque).toBe(50); // voltar ao perfil traz o salvo
    await t.c.tratar(P.preset('arcade'));
    expect(t.noF1.get('arcade.choque.forca')).toBe(60);
    await t.c.tratar(P.preset('realista'));
    await t.c.tratar(P.padraoPerfil());
    expect(t.c.arcade()!.regras.forcaChoque).toBe(75);
    expect(lerPerfil(t.g, 'realista')).toEqual({});
  });

  it('o Realista custom segue na chave antiga; guarda estranha = vazio; a mensagem passa pelo leitor', () => {
    expect(chaveDoPerfil('realista-custom')).toBe('beyblade.preset-realista-custom');
    expect(chaveDoPerfil('arcade')).toBe('beyblade.perfil.arcade');
    const g = memoria(); g.mapa.set(chaveDoPerfil('pura'), '{"a":"lixo","b":2,"c":null}');
    expect(lerPerfil(g, 'pura')).toEqual({ b: 2 });
    expect(lerPerfil(null, 'pura')).toEqual({});
    for (const m of [P.salvarPerfil(), P.padraoPerfil()]) expect(P.lerMensagem(JSON.parse(JSON.stringify(m)))).toEqual(m);
  });
});
