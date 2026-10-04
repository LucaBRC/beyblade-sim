// claude---(batalha-serie-relogio)
// F1 (série) e F2 (relógio) em módulos puros: desempate, barra de giro, placar entre rodadas, revanche.
import { describe, expect, it } from 'vitest';
import type { Regras, ResultadoRodada } from '../../src/game/placar.ts';
import { barraDeGiro, desempatePeloRelogio, tickDoRelogio } from '../../src/game/relogio.ts';
import { Serie } from '../../src/game/serie.ts';

const REGRAS: Regras = { pontosRingOut: 1, pontosSleepOut: 1, pontosParaVencer: 3 };
const REL = { tempoMaxS: 25, folgaGiro: 0.03 };
const ro = (vencedor: 0 | 1, pontos = 1): ResultadoRodada => ({ vencedor, finalizacao: 'ring-out', tick: 100, pontos });

describe('relógio da rodada (F2)', () => {
  it('o tick de disparo é inteiro: 25 s a 2 kHz = 50 000', () => {
    expect(tickDoRelogio(25, 1 / 2000)).toBe(50000);
    expect(tickDoRelogio(0.0005, 1 / 2000)).toBe(1);
  });

  it('a barra é |ω| ÷ |ω do começo|; sem giro do começo, 0', () => {
    expect(barraDeGiro(-250, 500)).toBe(0.5);
    expect(barraDeGiro(300, -600)).toBe(0.5);
    expect(barraDeGiro(100, 0)).toBe(0);
  });

  it('a maior barra vence com folga ≥ 3 pontos e leva 1 ponto', () => {
    expect(desempatePeloRelogio(50000, [0.6, 0.4], REL)).toEqual({ vencedor: 0, finalizacao: 'tempo', tick: 50000, pontos: 1 });
    expect(desempatePeloRelogio(50000, [0.3, 0.5], REL).vencedor).toBe(1);
    expect(desempatePeloRelogio(50000, [0.6, 0.4], { ...REL, pontosTempo: 2 }).pontos).toBe(2);
  });

  it('diferença abaixo de 3 pontos é empate (a rodada se repete): 0,50 × 0,48 empata; 0,50 × 0,46 vence', () => {
    expect(desempatePeloRelogio(1, [0.5, 0.48], REL)).toEqual({ vencedor: null, finalizacao: 'tempo', tick: 1, pontos: 0 });
    expect(desempatePeloRelogio(1, [0.48, 0.5], REL).vencedor).toBeNull();
    expect(desempatePeloRelogio(1, [0.5, 0.46], REL).vencedor).toBe(0);
  });
});

describe('série ao vivo (F1)', () => {
  it('soma cada rodada UMA vez (a tela chama a cada quadro)', () => {
    const s = new Serie(), r = {};
    s.aoLancar('a|b');
    expect(s.registrar(r, ro(0), REGRAS)).toBe(true);
    expect(s.registrar(r, ro(0), REGRAS)).toBe(false);
    expect(s.placar.pontos).toEqual([1, 0]);
  });

  it('numera a rodada: a em jogo, a que acabou de acabar, e a próxima só depois de lançar', () => {
    const s = new Serie(), r1 = {}, r2 = {};
    s.aoLancar('a|b');
    expect(s.numero(r1)).toBe(1);
    s.registrar(r1, ro(1), REGRAS);
    expect(s.numero(r1)).toBe(1); // o aviso ainda é da rodada 1
    s.aoLancar('a|b');
    expect(s.numero(r2)).toBe(2);
  });

  it('R no meio da rodada (mesmo par) anula a rodada sem pontuar nem numerar', () => {
    const s = new Serie();
    s.aoLancar('a|b'); s.registrar({}, ro(0), REGRAS);
    s.aoLancar('a|b'); // relançou sem resultado novo
    s.aoLancar('a|b');
    expect(s.placar.pontos).toEqual([1, 0]);
    expect(s.numero({})).toBe(2);
  });

  it('fecha em pontosParaVencer, recusa mais pontos e a revanche zera tudo', () => {
    const s = new Serie();
    s.aoLancar('a|b');
    for (let i = 0; i < 3; i++) s.registrar({}, ro(1), REGRAS);
    expect(s.fim).toBe(true);
    expect(s.placar.vencedor).toBe(1);
    expect(s.registrar({}, ro(0), REGRAS)).toBe(false);
    expect(s.aoLancar('a|b')).toBe(true); // revanche, mesmo par
    expect(s.fim).toBe(false);
    expect(s.placar.pontos).toEqual([0, 0]);
    expect(s.placar.rodadas).toHaveLength(0);
  });

  it('par, estádio ou preset novo recomeça a série; o mesmo mantém', () => {
    const s = new Serie();
    s.aoLancar('a|b|bb10|ARCADE'); s.registrar({}, ro(0), REGRAS);
    expect(s.aoLancar('a|b|bb10|ARCADE')).toBe(false);
    expect(s.aoLancar('a|b|lab|ARCADE')).toBe(true);
    expect(s.placar.pontos).toEqual([0, 0]);
  });

  it('empate (ou relógio sem folga) não pontua e a rodada entra no registro', () => {
    const s = new Serie();
    s.aoLancar('a|b');
    s.registrar({}, desempatePeloRelogio(1, [0.5, 0.5], REL), REGRAS);
    expect(s.placar.pontos).toEqual([0, 0]);
    expect(s.placar.rodadas).toHaveLength(1);
  });

  it('vitória pelo relógio vale 1 e leva a série ao fim junto com os outros fins', () => {
    const s = new Serie();
    s.aoLancar('a|b');
    s.registrar({}, desempatePeloRelogio(1, [0.9, 0.2], REL), REGRAS);
    s.registrar({}, { vencedor: 0, finalizacao: 'sleep-out', tick: 9, pontos: 1 }, REGRAS);
    s.registrar({}, ro(0), REGRAS);
    expect(s.placar.vencedor).toBe(0);
    expect(s.placar.pontos).toEqual([3, 0]);
  });
});
