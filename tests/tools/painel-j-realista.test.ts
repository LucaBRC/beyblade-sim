// claude---(painel-j)
// Os sliders da janela J valem no Realista, por cima dos valores do preset: o canal guarda os ajustes, a rodada seguinte os lê,
// a janela vê os números do preset ativo e as chaves que ele não tem vêm "desligadas".
import { describe, it, expect } from 'vitest';
import { arcadeDoPreset } from '../../src/content/presets-arcade.ts';
import { listarParametros } from '../../src/content/parametros.ts';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';
import * as P from '../../src/tools/painel-arcade/protocolo.ts';
import type { Mensagem } from '../../src/tools/painel-arcade/protocolo.ts';
import { CanalArcade } from '../../src/tools/visao/canal-arcade.ts';
import type { PainelDoCanal } from '../../src/tools/visao/canal-arcade.ts';

const dados = await carregarDadosNode();
const catalogo = listarParametros(dados); // claude---(testes-camadas) o catálogo uma vez por arquivo (compilar os beys custa ~3 s)
const ids = [...dados.beys.keys()].sort();

function montar(replay = false) {
  const noF1 = new Map<string, number>(), salvos: string[][] = [];
  const painel: PainelDoCanal = {
    mudar: (k, v) => { noF1.set(k, v); return true; }, valorDe: (k) => noF1.get(k) ?? 0.77, alterada: (k) => noF1.has(k),
    salvar: async (filtro = () => true) => { salvos.push([...noF1.keys()].filter((k) => filtro(k))); return 'salvo'; }, digitando: () => false,
  };
  const enviadas: Mensagem[] = [];
  const canal = { postMessage: (m: unknown) => { enviadas.push(P.lerMensagem(m)!); }, onmessage: null as ((e: { data: unknown }) => void) | null };
  const c = new CanalArcade({ painel, ids, indices: [0, 1], lancar: () => {}, semente: () => 1, replay: () => replay }, dados, canal, null, catalogo);
  const estado = () => { const e = enviadas.at(-1)!; if (e.tipo !== 'estado') throw new Error('sem estado'); return e; };
  return { c, noF1, salvos, estado };
}

describe('Realista: os sliders valem por cima do preset', () => {
  it('mudar a força do choque muda as regras da rodada seguinte (e o F1 não é tocado)', async () => {
    const t = montar();
    await t.c.tratar(P.preset('realista'));
    expect(t.c.arcade()!.regras.forcaChoque).toBe(75);
    await t.c.tratar(P.mudar('arcade.choque.forca', 60));
    expect(t.c.arcade()!.regras.forcaChoque).toBe(60);
    expect(t.c.arcade()!.regras.giroPonta).toBe(0.6); // o resto continua o do preset
    expect(t.noF1.has('arcade.choque.forca')).toBe(false);
  });

  it('a janela vê o valor do preset, depois o ajustado, e a chave marcada como alterada', async () => {
    const t = montar();
    await t.c.tratar(P.preset('realista'));
    expect(t.estado().valores['arcade.choque.forca']).toBe(75);
    expect(t.estado().valores['arcade.giro.ar']).toBe(0.6);
    expect(t.estado().alterados).toEqual([]);
    await t.c.tratar(P.mudar('arcade.giro.ar', 0.4));
    await t.c.tratar(P.pedirEstado());
    expect(t.estado().valores['arcade.giro.ar']).toBe(0.4);
    expect(t.estado().alterados).toEqual(['arcade.giro.ar']);
    expect(t.c.arcade()!.escalaAr).toBe(0.4);
  });

  it('valor fora da faixa fica preso nela (não derruba o lançamento)', async () => {
    const t = montar();
    await t.c.tratar(P.preset('realista'));
    await t.c.tratar(P.mudar('arcade.choque.forca', 5000));
    expect(t.c.arcade()!.regras.forcaChoque).toBe(125);
    await t.c.tratar(P.mudar('arcade.choque.forca', -3));
    expect(t.c.arcade()!.regras.forcaChoque).toBe(40);
  });

  it('grupo que o preset desliga (vida, dano, atração, atributos): vem em `desligados` e o slider não muda nada', async () => {
    const t = montar();
    await t.c.tratar(P.preset('realista'));
    const off = t.estado().desligados!;
    for (const g of ['vida', 'dano', 'atracao', 'atributos']) expect(off.some((k) => k.startsWith(`arcade.${g}.`))).toBe(true);
    expect(off).not.toContain('arcade.choque.forca');
    expect(off).not.toContain('fisica.lancadorRpm');
    const antes = JSON.stringify(t.c.arcade());
    await t.c.tratar(P.mudar('arcade.dano.escalaDano', 3000));
    await t.c.tratar(P.mudar('arcade.vida.hp', 2));
    expect(JSON.stringify(t.c.arcade())).toBe(antes);
    expect(t.c.arcade()!.regras.danoEscala).toBeNull();
  });

  it('o rpm do lançador vai ao F1 em qualquer preset', async () => {
    const t = montar();
    await t.c.tratar(P.preset('realista'));
    await t.c.tratar(P.mudar('fisica.lancadorRpm', 4000));
    expect(t.noF1.get('fisica.lancadorRpm')).toBe(4000);
  });

  it('trocar de preset, ou clicar no Realista de novo, devolve os valores do preset', async () => {
    const t = montar();
    await t.c.tratar(P.preset('realista'));
    await t.c.tratar(P.mudar('arcade.choque.forca', 60));
    await t.c.tratar(P.preset('realista'));
    expect(t.c.arcade()!.regras.forcaChoque).toBe(75);
    await t.c.tratar(P.mudar('arcade.choque.forca', 60));
    t.c.escolher('arcade');
    t.c.escolher('realista');
    expect(t.c.arcade()!.regras.forcaChoque).toBe(75);
    expect(t.estado().valores['arcade.choque.forca']).toBe(75);
  });

  it('o Arcade segue como era: o slider vai ao F1 e nada fica desligado; o Salvar só grava no Arcade', async () => {
    const t = montar();
    await t.c.tratar(P.mudar('arcade.choque.forca', 90));
    expect(t.noF1.get('arcade.choque.forca')).toBe(90);
    await t.c.tratar(P.pedirEstado());
    expect(t.estado().desligados).toEqual([]);
    expect(t.c.arcade()).toBeUndefined();
    await t.c.tratar(P.salvar());
    expect(t.salvos).toEqual([['arcade.choque.forca']]);
    await t.c.tratar(P.preset('realista'));
    await t.c.tratar(P.salvar());
    expect(t.salvos).toHaveLength(1);
  });

  it('Física pura: toda arcade.* desligada, o rpm não; o slider não muda a rodada', async () => {
    const t = montar();
    await t.c.tratar(P.preset('pura'));
    const off = t.estado().desligados!;
    expect(off.every((k) => k.startsWith('arcade.') || k.startsWith('controles.'))).toBe(true); // claude---(painel-b) os golpes também só existem no Arcade
    expect(off).toContain('arcade.choque.forca');
    await t.c.tratar(P.mudar('arcade.choque.forca', 90));
    expect(t.noF1.size).toBe(0);
  });

  it('o preset puro compilado sem ajuste é o de sempre (arcadeDoPreset sem o 3º argumento)', () => {
    expect(arcadeDoPreset(dados, 'realista', {})).toEqual(arcadeDoPreset(dados, 'realista'));
  });

  it('o protocolo aceita o estado sem `desligados` (batalha antiga) e com ele', () => {
    const base = {
      tipo: 'estado', vermelho: 'a', azul: 'b', semente: 1, valores: {}, alterados: [], fisicaPura: false, fisicaPuraNaRodada: false, replay: false
    };
    expect(P.lerMensagem(base)).not.toBeNull();
    expect((P.lerMensagem({ ...base, desligados: ['arcade.vida.hp'] }) as { desligados: string[] }).desligados).toEqual(['arcade.vida.hp']);
  });
});
