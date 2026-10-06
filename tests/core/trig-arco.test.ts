// claude---(trig)
// atan, atan2, asen e acos do módulo próprio: ≤ 2 ulp contra o Math em 1e5 amostras por faixa e os casos exatos.
// Faixas medidas (src/tools/diag/trig-args.ts): atan2 com |y|, |x| de 4e-19 a 0,32 (testamos até 10×) e zeros no
// caminho quente; acos em mundo.ts:192 com 0,48 ≤ |x| < 1 e 1 − |x| até 3,9e-7.
import { describe, it, expect } from 'vitest';
import { atan, atan2, asen, acos } from '../../src/core/trig/index.ts';
import { piorErro, uniforme, logUniforme } from './trig-apoio.ts';
import type { Gerador } from './trig-apoio.ts';
import { proximo } from '../../src/core/prng.ts';

/** ±(1 − k·2⁻⁵³), k log-uniforme em [1, 2⁴⁰]: densa perto de ±1 */
const pertoDeUm: Gerador = (p) => {
  const v = 1 - Math.round(2 ** (40 * proximo(p))) * 2 ** -53;
  return proximo(p) < 0.5 ? -v : v;
};

const CASOS: [string, (...a: number[]) => number, (...a: number[]) => number, [string, Gerador[]][]][] = [
  ['atan', atan, Math.atan, [
    ['|x| < 1e-8', [uniforme(-1e-8, 1e-8)]],
    ['|x| < 0,4375', [uniforme(-0.4375, 0.4375)]],
    ['0,4375 ≤ |x| < 2,4375', [logUniforme(0.4375, 2.4375)]],
    ['2,4375 ≤ |x| < 1e3', [logUniforme(2.4375, 1e3)]],
    ['|x| log-uniforme em [1e-20, 1e20]', [logUniforme(1e-20, 1e20)]],
  ]],
  ['atan2', atan2, Math.atan2, [
    ['|y|, |x| ≤ 3,2 (10× a medida)', [uniforme(-3.2, 3.2), uniforme(-3.2, 3.2)]],
    ['|y|, |x| log-uniformes em [1e-20, 3,2]', [logUniforme(1e-20, 3.2), logUniforme(1e-20, 3.2)]],
    ['perto do eixo x (|y| ≪ |x|)', [logUniforme(1e-20, 1e-12), logUniforme(1e-3, 3.2)]],
    ['perto do eixo y (|x| ≪ |y|)', [logUniforme(1e-3, 3.2), logUniforme(1e-20, 1e-12)]],
    ['|y|, |x| log-uniformes em [1e-300, 1e300]', [logUniforme(1e-300, 1e300), logUniforme(1e-300, 1e300)]],
  ]],
  ['asen', asen, Math.asin, [
    ['|x| < 1e-8', [uniforme(-1e-8, 1e-8)]],
    ['|x| < 0,5', [uniforme(-0.5, 0.5)]],
    ['|x| ≤ 1', [uniforme(-1, 1)]],
    ['perto de ±1 (1 − k·2⁻⁵³)', [pertoDeUm]],
  ]],
  ['acos', acos, Math.acos, [
    ['|x| < 1e-8', [uniforme(-1e-8, 1e-8)]],
    ['|x| < 0,5', [uniforme(-0.5, 0.5)]],
    ['|x| ≤ 1', [uniforme(-1, 1)]],
    ['0,48 ≤ x < 1 (medida, mundo.ts:192)', [uniforme(0.48, 1)]],
    ['perto de ±1 (1 − k·2⁻⁵³)', [pertoDeUm]],
  ]],
];

describe('atan, atan2, asen e acos: ≤ 2 ulp contra o Math', () => {
  CASOS.forEach(([nome, f, ref, faixas], i) => {
    faixas.forEach(([faixa, geradores], j) => {
      it(`${nome} em ${faixa}`, () => {
        const pior = piorErro(f, ref, geradores, 2000 + 10 * i + j);
        expect(pior.ulps, `pior em ${pior.x}: ${pior.obtido} × Math ${pior.esperado}`).toBeLessThanOrEqual(2);
      });
    });
  });
});

describe('casos exatos', () => {
  const Z = [0, -0], DIFERENTES = [1, -1, 2.5, -1e-300, Infinity, -Infinity];

  it('atan2 nos 8 casos de ±0 com ±0 e ±y, igual ao Math bit a bit', () => {
    for (const y of Z) for (const x of Z) expect(
      Object.is(atan2(y, x), Math.atan2(y, x)), `atan2(${Object.is(y, -0) ? '-0' : y}, ${Object.is(x, -0) ? '-0' : x})`
    ).toBe(true);
    expect(Object.is(atan2(0, 0), 0)).toBe(true);
    expect(Object.is(atan2(-0, 0), -0)).toBe(true);
    expect(atan2(0, -0)).toBe(Math.PI);
    expect(atan2(-0, -0)).toBe(-Math.PI);
    for (const y of [2, -2]) for (const x of Z) expect(atan2(y, x)).toBe(Math.atan2(y, x)); // ±y sobre ±0: ±π/2
  });

  it('atan2 nos eixos, com ±Inf e NaN, igual ao Math bit a bit', () => {
    for (const z of Z) for (const v of DIFERENTES) {
      expect(Object.is(atan2(z, v), Math.atan2(z, v)), `atan2(${z}, ${v})`).toBe(true);
      expect(Object.is(atan2(v, z), Math.atan2(v, z)), `atan2(${v}, ${z})`).toBe(true);
    }
    for (const y of DIFERENTES) for (const x of DIFERENTES) expect(Object.is(atan2(y, x), Math.atan2(y, x)), `atan2(${y}, ${x})`).toBe(true);
    expect(atan2(NaN, 1)).toBeNaN();
    expect(atan2(1, NaN)).toBeNaN();
  });

  it('acos(1) = 0, acos(−1) = π, asen(±1) = ±π/2, atan(±Inf) = ±π/2, fora de [−1, 1] dá NaN', () => {
    expect(Object.is(acos(1), 0)).toBe(true);
    expect(acos(-1)).toBe(Math.PI);
    expect(asen(1)).toBe(Math.PI / 2);
    expect(asen(-1)).toBe(-Math.PI / 2);
    expect(Object.is(asen(-0), -0)).toBe(true);
    expect(acos(0)).toBe(Math.PI / 2);
    expect(atan(Infinity)).toBe(Math.PI / 2);
    expect(Object.is(atan(-0), -0)).toBe(true);
    for (const x of [1.0000000000000002, -2, NaN, Infinity]) { expect(acos(x)).toBeNaN(); expect(asen(x)).toBeNaN(); }
    expect(atan(NaN)).toBeNaN();
  });
});
