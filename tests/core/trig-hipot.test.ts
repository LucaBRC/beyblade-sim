// claude---(trig)
// hypot de 2 e 3 argumentos: ≤ 2 ulp contra o Math em 1e5 amostras por faixa e os casos exatos. Faixas medidas
// (src/tools/diag/trig-args.ts): hypot2 até 225 (compilar-estadio.ts:40; no caminho quente até 0,32) e com argumentos
// de 1,6e-8; hypot3 até 20,5 (contorno.ts:100). Testamos até 10× isso e as pontas da faixa do double.
import { describe, it, expect } from 'vitest';
import { hypot, hypot3 } from '../../src/core/trig/index.ts';
import { piorErro, uniforme, logUniforme } from './trig-apoio.ts';
import type { Gerador } from './trig-apoio.ts';

const dois = (g: Gerador): Gerador[] => [g, g];
const tres = (g: Gerador): Gerador[] => [g, g, g];
const FAIXAS: [string, (k: Gerador) => Gerador[], (...a: number[]) => number, [string, Gerador][]][] = [
  ['hypot', dois, (x, y) => hypot(x!, y!), [
    ['|x|, |y| ≤ 2250 (10× a medida)', uniforme(-2250, 2250)],
    ['|x|, |y| ≤ 3,2 (10× o caminho quente)', uniforme(-3.2, 3.2)],
    ['|x|, |y| log-uniformes em [1e-9, 2250]', logUniforme(1e-9, 2250)],
    ['|x|, |y| log-uniformes em [1e-300, 1e300]', logUniforme(1e-300, 1e300)],
  ]],
  ['hypot3', tres, (x, y, z) => hypot3(x!, y!, z!), [
    ['|x|, |y|, |z| ≤ 205 (10× a medida)', uniforme(-205, 205)],
    ['|x|, |y|, |z| log-uniformes em [1e-9, 205]', logUniforme(1e-9, 205)],
    ['|x|, |y|, |z| log-uniformes em [1e-300, 1e300]', logUniforme(1e-300, 1e300)],
  ]],
];

describe('hypot e hypot3: ≤ 2 ulp contra o Math', () => {
  FAIXAS.forEach(([nome, args, f, faixas], i) => {
    faixas.forEach(([faixa, g], j) => {
      it(`${nome} em ${faixa}`, () => {
        const pior = piorErro(f, Math.hypot, args(g), 3000 + 10 * i + j);
        expect(pior.ulps, `pior em ${pior.x}: ${pior.obtido} × Math ${pior.esperado}`).toBeLessThanOrEqual(2);
      });
    });
  });
});

describe('casos exatos', () => {
  it('hypot(0, 0) = 0 (também com −0), hypot(x, 0) = |x|, ternas pitagóricas exatas', () => {
    expect(Object.is(hypot(0, 0), 0)).toBe(true);
    expect(Object.is(hypot(-0, -0), 0)).toBe(true);
    expect(Object.is(hypot3(-0, 0, -0), 0)).toBe(true);
    expect(hypot(-7.25, 0)).toBe(7.25);
    expect(hypot3(0, -1e-310, 0)).toBe(1e-310);
    expect(hypot(3, 4)).toBe(5);
    expect(hypot(5 * 2 ** 1000, 12 * 2 ** 1000)).toBe(13 * 2 ** 1000); // escala para baixo
    expect(hypot(3 * 2 ** -1060, 4 * 2 ** -1060)).toBe(5 * 2 ** -1060); // subnormais, escala para cima
    expect(hypot3(1, 2, 2)).toBe(3);
    expect(hypot3(2, 3, 6)).toBe(7);
  });

  it('não estoura nem some por underflow; ±Inf ganha de NaN, como no Math', () => {
    expect(hypot(1e308, 1e308)).toBe(Math.hypot(1e308, 1e308));
    expect(hypot(1.7e308, 1.7e308)).toBe(Infinity);
    expect(hypot(5e-324, 5e-324)).toBe(Math.hypot(5e-324, 5e-324));
    expect(hypot(NaN, Infinity)).toBe(Infinity);
    expect(hypot3(NaN, 1, -Infinity)).toBe(Infinity);
    expect(hypot(NaN, 1)).toBeNaN();
    expect(hypot3(1, 2, NaN)).toBeNaN();
  });
});
