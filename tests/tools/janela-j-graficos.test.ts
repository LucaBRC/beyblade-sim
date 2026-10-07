// claude---(janela-j)
// O gráfico de cada ajuste do Fino: as estimativas de estimativas.ts (as mesmas do texto "~17 s"), 49 pontos, a marca do padrão e a do valor de
// agora, o aviso "estimativa" e o trecho só medido até certo ponto. As três tabelas que viraram `export` seguem com os mesmos números.
import { describe, it, expect } from 'vitest';
import { CONTROLES } from '../../src/tools/painel-arcade/controles-nomeados.ts';
import {
  CAMBALEIO_POR_AMORTECIMENTO, INCLINACAO_POR_FIRMEZA, RINGOUT_POR_FORCA, duracaoEstimada, leitura, tabela,
} from '../../src/tools/painel-arcade/estimativas.ts';
import { graficoDe } from '../../src/tools/painel-arcade/nova/graficos.ts';
import { doArcade } from './janela-j-base.ts';

const controle = (id: string) => CONTROLES.find((c) => c.id === id)!;
const com = (extra: Record<string, number>) => ({ ...doArcade, ...extra });

describe('as tabelas de estimativas (agora exportadas) não mudaram', () => {
  it('os pontos medidos de data/arcade.ts e data/tuning/arcade.ts', () => {
    expect(RINGOUT_POR_FORCA).toEqual([[50, 13], [75, 20], [100, 36], [125, 46]]);
    expect(CAMBALEIO_POR_AMORTECIMENTO).toEqual([[0, 3.6], [30, 0.25], [100, 0.1], [300, 0.05]]);
    expect(INCLINACAO_POR_FIRMEZA).toEqual([[0, 6.6], [3, 4.5]]);
    expect(tabela(RINGOUT_POR_FORCA, 100)).toBe(36);
  });
});

describe('graficoDe: os 7 controles do Ajuste fino', () => {
  it('49 pontos finitos, domínio crescente, marcas dentro dele, ticks e textos', () => {
    for (const c of CONTROLES) {
      const g = graficoDe(c, doArcade, doArcade);
      expect(g.pontos, c.id).toHaveLength(49);
      for (const [x, y] of g.pontos) { expect(Number.isFinite(x), c.id).toBe(true); expect(Number.isFinite(y), c.id).toBe(true); }
      expect(g.dom[0], c.id).toBeLessThan(g.dom[1]);
      for (const x of [g.xAtual, g.xPadrao]) { expect(x, c.id).toBeGreaterThanOrEqual(g.dom[0]); expect(x, c.id).toBeLessThanOrEqual(g.dom[1]); }
      expect(g.ticks.length, c.id).toBeGreaterThanOrEqual(2);
      expect(g.eixoY.length, c.id).toBeGreaterThan(0);
      expect(g.fmt(g.yAtual), c.id).not.toMatch(/NaN|undefined/);
      expect(g.mexe.length, `${c.id}: Mexe em`).toBeGreaterThan(0);
    }
  });

  it('sem mexer em nada, "agora" = "padrão do preset"', () => {
    for (const c of CONTROLES) {
      const g = graficoDe(c, doArcade, doArcade);
      expect(g.yAtual, c.id).toBeCloseTo(g.yPadrao, 9);
      expect(g.xAtual, c.id).toBeCloseTo(g.xPadrao, 9);
    }
  });

  // claude---(opcoes-j) o ring-out mexe só na atração, sem curva medida: o aviso dele virou o de todos
  it('o aviso diz que é estimativa', () => {
    for (const c of CONTROLES) expect(graficoDe(c, doArcade, doArcade).nota, c.id).toBe('estimativa do jogo, não medida');
  });

  it('Força das batidas: o ponto de agora cai na tabela de ring-out (100 N = 36%)', () => {
    const g = graficoDe(controle('forca'), com({ 'arcade.choque.forca': 100 }), doArcade);
    expect(g.xAtual).toBe(100);
    expect(g.yAtual).toBeCloseTo(36, 9);
    expect(g.fmt(g.yAtual)).toBe('36%');
    expect(g.dom).toEqual([40, 125]);
  });

  it('Cambaleio: 100 de eixo firme = 0,10° (tabela de Storm e Galaxy)', () => {
    const g = graficoDe(controle('cambaleio'), com({ 'arcade.estabilidade.amortecimento': 100 }), doArcade);
    expect(g.yAtual).toBeCloseTo(0.1, 9);
    expect(g.fmt(g.yAtual)).toBe('0,10°');
  });

  // claude---(opcoes-j) era "firmeza 3 = 4,5°": o controle não mexe mais na firmeza (ela só tem a linha do Em teste)
  it('Facilidade de ring-out: só a atração, no gráfico por posição (Normal = 0,02 N, a posição 2)', () => {
    const c = controle('ringout');
    expect(c.chaves).toEqual(['arcade.atracao.forca']);
    expect(c.posicoes.map((p) => p.valores[0])).toEqual([0.05, 0.03, 0.02, 0]);
    const g = graficoDe(c, doArcade, doArcade);
    expect(g.eixoX).toBe('posição do ajuste');
    expect(g.xAtual).toBeCloseTo(2, 9);
    expect(g.medidoAte).toBeUndefined();
  });

  it('Duração: o ponto de agora é a duracaoEstimada dos valores de agora (a mesma do texto "~N s")', () => {
    const c = controle('duracao');
    const v = com({ 'arcade.giro.ar': 0.4, 'arcade.vida.hp': 1.5 }); // a posição "Longa"
    const g = graficoDe(c, v, doArcade);
    expect(g.xAtual).toBeCloseTo(2, 6);
    expect(g.yAtual).toBeCloseTo(duracaoEstimada(v), 6);
    expect(leitura(c, v, doArcade).estimativa).toBe(`batalha ~${g.fmt(g.yAtual).replace(' s', '')} s na tela`);
    expect(g.pontos.at(-1)![1]).toBeGreaterThan(g.pontos[0]![1]); // Curta → Maratona: a batalha dura mais
  });

  it('Velocidade: mais rápido, batalha mais curta na tela', () => {
    const g = graficoDe(controle('velocidade'), com({ 'arcade.jogo.velocidade': 1.5 }), doArcade);
    expect(g.dom).toEqual([1, 1.5]);
    expect(g.pontos[0]![1]).toBeGreaterThan(g.pontos.at(-1)![1]);
    expect(g.yAtual).toBeLessThan(g.yPadrao);
  });

  it('modo sem vida e sem dano (desligados): o gráfico da duração não usa esses grupos', () => {
    const c = controle('duracao');
    const v = com({ 'arcade.vida.hp': 3, 'arcade.dano.escalaDano': 100 });
    const normal = graficoDe(c, v, doArcade);
    const sem = graficoDe(c, v, doArcade, new Set(['arcade.vida.hp', 'arcade.dano.escalaDano']));
    expect(sem.yAtual).toBeCloseTo(duracaoEstimada(v, true, true), 6);
    expect(sem.yAtual).not.toBeCloseTo(normal.yAtual, 3);
  });

  it('os valores de agora vêm de `v` e os do padrão de `padroes` (mexer em v não mexe na marca do padrão)', () => {
    const c = controle('forca');
    const g = graficoDe(c, com({ 'arcade.choque.forca': 125 }), doArcade);
    expect(g.xPadrao).toBe(Math.min(125, Math.max(40, doArcade['arcade.choque.forca']!))); // preso ao domínio do gráfico
    expect(g.xAtual).toBe(125);
    expect(g.yAtual).toBeGreaterThan(g.yPadrao - 1e-9);
  });
});
