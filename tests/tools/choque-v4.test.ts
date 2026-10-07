// claude---(atributos-v4) as contas da medida A (src/tools/diag/choque-v4/resumo.ts): o ajuste log-log e as métricas M1a, M1b, M2, M3 e o J do 2º tick
import { describe, it, expect } from 'vitest';
import { ajusteLog, metricas } from '../../src/tools/diag/choque-v4/resumo.ts';
import type { Impacto } from '../../src/tools/diag/choque-v4/trabalhador.ts';

const imp = (vAp: number, j1: number, jResto = 0, ma = 43.2, mb = 43.2, dva = 0.5, dvb = 0.5): Impacto => (
  { par: 0, semente: 1, t: 0, ma, mb, vAp, j1, jResto, ticks: 1 + (jResto > 0 ? 1 : 0), dva, dvb }
);

describe('medida A: as contas', () => {
  it('o ajuste log-log acha o expoente de uma lei de potência', () => {
    const pts = [0.1, 0.2, 0.4, 0.8].map((x) => [x, 3 * x ** 1.5] as const);
    expect(ajusteLog(pts).b).toBeCloseTo(1.5, 10);
    expect(ajusteLog(pts).r).toBeCloseTo(1, 10);
  });
  it('J proporcional a μ_red·v dá M1b = 1; J constante (o teto de hoje) dá 0', () => {
    const prop = metricas([0.1, 0.3, 0.6, 0.9].map((v) => imp(v, 0.1 * v)));
    expect(prop.m1b.b).toBeCloseTo(1, 10);
    const plano = metricas([0.1, 0.3, 0.6, 0.9].map((v) => imp(v, 0.0225 + 1e-6 * v)));
    expect(Math.abs(plano.m1b.b)).toBeLessThan(0.01);
  });
  it('M1a conta os impactos com fRef < F < fMax; M2 = J p90/p50; o J do 2º tick em diante ÷ o 1º', () => {
    const k = metricas([imp(0.1, 0.02), imp(0.4, 0.04, 0.08), imp(2, 0.08)]);
    expect(k.m1a).toBeCloseTo(1 / 3, 10); // só 0,4 m/s cai entre 45 e 125 N
    expect(k.restoAcima).toBeCloseTo(1 / 3, 10); // 0,08/0,04 = 2 > 1,5
    expect(k.m2).toBeCloseTo(0.12 / 0.08, 10);
  });
  it('M3 = 1 quando Δv segue 1/m (o mesmo J nos dois lados)', () => {
    const k = metricas([imp(0.3, 0.03, 0, 50, 37, 0.03 / 0.05, 0.03 / 0.037)]);
    expect(k.m3).toBeCloseTo(1, 10);
  });
});
