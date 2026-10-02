// claude---(testes-lancamentos)
// Lançamentos da bancada: estilos da spec §5, lados opostos, lançador esquerdo automático e o erro
// humano (perturbação) pelo PRNG da semente.
import { describe, it, expect } from 'vitest';
import { criarPrng } from '../../src/core/prng.ts';
import { lancamento, perturbar, ESTILOS } from '../../src/tools/bancada/lancamentos.ts';
import { specTeste } from '../sim/apoio.ts';

const grau = Math.PI / 180;
const OMEGA = 500;

describe('lançamentos', () => {
  it('estilos: inclinação, velocidade e fração do giro do lançador', () => {
    expect(ESTILOS.normal).toEqual({ inclinacao: 10 * grau, velocidade: 0.5, fracaoGiro: 1 });
    expect(ESTILOS.sliding).toEqual({ inclinacao: 25 * grau, velocidade: 1.5, fracaoGiro: 1 });
    expect(ESTILOS.inclinado).toEqual({ inclinacao: 25 * grau, velocidade: 0.5, fracaoGiro: 1 });
    expect(ESTILOS.fraco).toEqual({ inclinacao: 10 * grau, velocidade: 0.3, fracaoGiro: 0.6 });
    const p = lancamento(specTeste(), 0, 'fraco', OMEGA);
    expect(p.omega).toBeCloseTo(300, 12);
    expect(p.velocidade).toBe(0.3);
  });

  it('lado 0 em +120 mm e lado 1 em −120 mm, no mesmo sentido de órbita; giro esquerdo espelha', () => {
    const d0 = lancamento(specTeste(), 0, 'normal', OMEGA), d1 = lancamento(specTeste(), 1, 'normal', OMEGA);
    expect([d0.x, d0.z, d1.x, d1.z]).toEqual([0.12, 0, -0.12, 0]);
    // simetria de ponto: velocidades opostas, o mesmo sentido de giro em torno do centro
    expect(Math.cos(d0.direcao)).toBeCloseTo(-Math.cos(d1.direcao), 12);
    expect(Math.sin(d0.direcao)).toBeCloseTo(-Math.sin(d1.direcao), 12);
    const e0 = lancamento(specTeste({ sentido: -1 }), 0, 'normal', OMEGA);
    expect(Math.sin(e0.direcao)).toBeCloseTo(-Math.sin(d0.direcao), 12);
  });

  it('perturbação: dentro dos limites, determinística pela semente, e varia entre sementes', () => {
    const base = lancamento(specTeste(), 0, 'normal', OMEGA);
    const a = perturbar(base, criarPrng(7)), b = perturbar(base, criarPrng(7)), c = perturbar(base, criarPrng(8));
    expect(a).toEqual(b);
    expect(a).not.toEqual(c);
    for (let s = 1; s <= 200; s++) {
      const p = perturbar(base, criarPrng(s));
      expect(Math.abs(p.x - base.x)).toBeLessThanOrEqual(0.005);
      expect(Math.abs(p.z - base.z)).toBeLessThanOrEqual(0.005);
      expect(Math.abs(p.inclinacao - base.inclinacao)).toBeLessThanOrEqual(3 * grau);
      expect(Math.abs(p.direcao - base.direcao)).toBeLessThanOrEqual(3 * grau);
      expect(Math.abs(p.omega / base.omega - 1)).toBeLessThanOrEqual(0.08);
      expect(Math.abs(p.velocidade / base.velocidade - 1)).toBeLessThanOrEqual(0.08);
      // claude---(fase-lancamento) a roda sai numa posição qualquer da volta
      expect(p.fase).toBeGreaterThanOrEqual(0);
      expect(p.fase).toBeLessThan(2 * Math.PI);
    }
    const fases = Array.from({ length: 200 }, (_, s) => perturbar(base, criarPrng(s + 1)).fase as number);
    expect(Math.min(...fases)).toBeLessThan(0.2);
    expect(Math.max(...fases)).toBeGreaterThan(2 * Math.PI - 0.2);
  });
});
