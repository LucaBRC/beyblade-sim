// claude---(coice-base) ganho base do coice (arcade.atributos.coiceBase): uma vez por impacto, com rearme e velocidade mínima; g = 1 é o jogo de hoje
import { describe, it, expect } from 'vitest';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';
import { compilarArcade } from '../../src/content/compilar-arcade.ts';
import { numerosArcade, regrasArcade } from '../../src/regras/arcade.ts';
import { aplicarDano, novoEstadoArcade, numerosEstadoArcade } from '../../src/regras/arcade-jogo.ts';
import { coiceStatus } from '../../src/regras/arcade-status.ts';
import type { Corpo } from '../../src/sim/corpo.ts';

const dados = await carregarDadosNode();
const com = (t: Record<string, number>) => compilarArcade({ ...dados, tuning: { ...dados.tuning, ...t } }).regras;
const CORPOS = [{ atk: 1, def: 1, sta: 1 }, { atk: 1, def: 1, sta: 1 }];
const regras = (extra: Record<string, unknown>) => regrasArcade({ atributosV3: true, corpos: CORPOS, ...extra });

/** Dois corpos em x = 0 e 0,04 m; o 0 vem a `v0` m/s. O "solver" tirou 0,2 m/s do 0 (e deu ao 1). Devolve o v.x do corpo 0 depois do passo. */
function passo(r: ReturnType<typeof regras>, e: ReturnType<typeof novoEstadoArcade>, v0: number, jn: number): number {
  const corpo = (x: number, vx: number) => (
    {
      ativo: true, p: { x, y: 0, z: 0 }, v: { x: vx, y: 0, z: 0 }, L: { x: 0, y: 1, z: 0 }, q: { x: 0, y: 0, z: 0, w: 1 },
      spec: { massa: 0.04, I1: 1e-5, I3: 1e-5 }
    }
  );
  const cs = [corpo(0, v0 - 0.2), corpo(0.04, 0.2)] as unknown as Corpo[];
  e.golpes.antes[0] = { x: v0, y: 0, z: 0 }; e.golpes.antes[1] = { x: 0, y: 0, z: 0 };
  aplicarDano(cs, r, e, jn > 0 ? [{ i: 0, j: 1, inicio: 0, fim: 1 }] : [], [jn], 1, 0.0005);
  return (cs[0] as Corpo).v.x;
}

describe('coice base (g)', () => {
  it('g = 1 (ausente ou explícito) é o de hoje: o Δv do choque não muda, passo a passo', () => {
    const a = regras({ coiceAtributos: 0 }), b = regras({ coiceAtributos: 0, coiceBase: 1, coiceRearme: 2, coiceVmin: 5 });
    const ea = novoEstadoArcade(2), eb = novoEstadoArcade(2);
    for (let t = 0; t < 4; t++) expect(passo(b, eb, 1, 1)).toBe(passo(a, ea, 1, 1));
    expect(passo(a, novoEstadoArcade(2), 1, 1)).toBeCloseTo(0.8, 12);
    expect(numerosEstadoArcade(b, eb)).toEqual(numerosEstadoArcade(a, ea));
    const k = regras({ coiceAtributos: 1, coiceBase: 1 }), k0 = regras({ coiceAtributos: 1 });
    expect(coiceStatus(k, 1.4, 0.8)).toBe(coiceStatus(k0, 1.4, 0.8));
  });
  it('fator = clamp(g + k·(ρ − 1), max(0,5; g − 1), g + 1); k = 0 dá só g', () => {
    const g2 = regras({ coiceBase: 2 }), rho = (2 * 1.4) / (1.4 + 0.8);
    expect(coiceStatus(g2, 1.4, 0.8)).toBe(2);
    expect(coiceStatus(regras({ coiceBase: 2, coiceAtributos: 1 }), 1.4, 0.8)).toBeCloseTo(2 + rho - 1, 12);
    expect(coiceStatus(regras({ coiceBase: 2, coiceAtributos: 2 }), 3, 0.1)).toBe(3); // teto g + 1
    expect(coiceStatus(regras({ coiceBase: 2, coiceAtributos: 2 }), 0.1, 3)).toBe(1); // piso g − 1
    expect(coiceStatus(regras({ coiceBase: 1.2, coiceAtributos: 2 }), 0.1, 3)).toBe(0.5); // piso 0,5
  });
  it('g = 2: o fator vale só no 1º passo do contato; rearma depois de `coiceRearme` passos sem impulso', () => {
    const r = regras({ coiceBase: 2, coiceRearme: 3, coiceVmin: 0.3 }), e = novoEstadoArcade(2);
    expect(passo(r, e, 1, 1)).toBeCloseTo(1 - 2 * 0.2, 12); // 1º passo: Δv × 2
    for (let t = 0; t < 3; t++) expect(passo(r, e, 1, 1)).toBeCloseTo(0.8, 12); // moagem: o Δv do solver, sem fator
    passo(r, e, 1, 0); passo(r, e, 1, 0); // só 2 passos sem impulso: ainda desarmado
    expect(passo(r, e, 1, 1)).toBeCloseTo(0.8, 12);
    for (let t = 0; t < 3; t++) passo(r, e, 1, 0); // 3 sem impulso: rearma
    expect(passo(r, e, 1, 1)).toBeCloseTo(0.6, 12);
    expect(r.danoEscala).toBeNull(); // sem o dano extra o estado entra no hash do mesmo jeito
    expect(numerosEstadoArcade(r, e)).toContain(-22);
    expect(numerosEstadoArcade(r, novoEstadoArcade(2))).not.toContain(-22); // tudo armado: vazio
  });
  it('abaixo de coiceVmin não dispara (e o contato lento não dispara depois, no mesmo impacto)', () => {
    const r = regras({ coiceBase: 2, coiceRearme: 3, coiceVmin: 0.3 }), e = novoEstadoArcade(2);
    expect(passo(r, e, 0.25, 1)).toBeCloseTo(0.05, 12);
    expect(passo(r, e, 1, 1)).toBeCloseTo(0.8, 12);
    expect(passo(regras({ coiceBase: 2, coiceVmin: 0.3 }), novoEstadoArcade(2), 0.3, 1)).toBeCloseTo(-0.1, 12); // = vmin dispara: 0,3 − 2·0,2
  });
});

describe('coice base no laço principal (danoEscala ligado, o caminho do jogo)', () => {
  const dano = { danoEscala: 500, danoTeto: null, danoRampa: null };
  it('g = 2: o fator vale só no 1º passo do contato, como sem dano; g = 1 não muda o Δv', () => {
    const r = regras({ ...dano, coiceBase: 2, coiceRearme: 3, coiceVmin: 0.3 }), e = novoEstadoArcade(2);
    expect(passo(r, e, 1, 1)).toBeCloseTo(0.6, 12);
    for (let t = 0; t < 3; t++) expect(passo(r, e, 1, 1)).toBeCloseTo(0.8, 12);
    for (let t = 0; t < 3; t++) passo(r, e, 1, 0);
    expect(passo(r, e, 1, 1)).toBeCloseTo(0.6, 12); // rearmou
    const um = regras({ ...dano, coiceBase: 1 }), e1 = novoEstadoArcade(2);
    for (let t = 0; t < 3; t++) expect(passo(um, e1, 1, 1)).toBeCloseTo(0.8, 12);
  });
});

describe('coice base: fora do disparo vale a fórmula do k de hoje', () => {
  it('sem descontinuidade entre g = 1 e g = 1,01 (kA > 0 e kA = 0)', () => {
    for (const k of [0, 1.5]) {
      const hoje = coiceStatus(regras({ coiceAtributos: k }), 1.4, 0.8);
      expect(coiceStatus(regras({ coiceAtributos: k, coiceBase: 2 }), 1.4, 0.8, false)).toBe(hoje);
    }
    expect(coiceStatus(regras({ coiceAtributos: 1 }), 1.4, 0.8)).toBeGreaterThan(1);
  });
});

describe('coice base: catálogo e hash', () => {
  it('padrão: desligado, fora das regras e do hash', () => {
    expect(dados.tuning['arcade.atributos.coiceBase']).toBe(1);
    expect(dados.tuning['arcade.atributos.coiceRearme']).toBe(6);
    expect(dados.tuning['arcade.atributos.coiceVmin']).toBe(0.3);
    const r = compilarArcade(dados).regras;
    expect(r.coiceBase).toBeUndefined();
    expect(numerosArcade(r)).not.toContain(-21);
  });
  it('ligado: entra nas regras e no hash com −21 (g, rearme, vmin)', () => {
    const r = com({ 'arcade.atributos.coiceBase': 2.5, 'arcade.atributos.coiceRearme': 9.4, 'arcade.atributos.coiceVmin': 0.5 });
    expect([r.coiceBase, r.coiceRearme, r.coiceVmin]).toEqual([2.5, 9, 0.5]);
    const n = numerosArcade(r);
    expect(n.slice(n.indexOf(-21))).toEqual([-21, 2.5, 9, 0.5]);
  });
});
