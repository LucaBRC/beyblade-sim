// claude---(trig)
// Os amostradores dos testes do trig cobrem a faixa que dizem cobrir (um log-uniforme em [1e-300, 1e300] chegou a
// devolver só ±Infinity, porque (b/a)^u estourava, e as faixas largas não testavam nada).
import { describe, it, expect } from 'vitest';
import { criarPrng } from '../../src/core/prng.ts';
import { logUniforme, uniforme, bordaQuadrante, ulps } from './trig-apoio.ts';
import type { Gerador } from './trig-apoio.ts';

function extremos(g: Gerador, n = 20_000): { min: number; max: number; finitas: boolean } {
  const p = criarPrng(1);
  let min = Infinity, max = 0, finitas = true;
  for (let i = 0; i < n; i++) {
    const v = Math.abs(g(p));
    if (!Number.isFinite(v)) finitas = false;
    min = Math.min(min, v); max = Math.max(max, v);
  }
  return { min, max, finitas };
}

describe('amostradores dos testes do trig', () => {
  it.each([[1e-300, 1e300], [1e-20, 3.2], [1e-9, 2250]])('log-uniforme em [%s, %s] é finito e cobre as duas pontas', (a, b) => {
    const e = extremos(logUniforme(a, b));
    expect(e.finitas).toBe(true);
    expect(e.min).toBeGreaterThanOrEqual(a);
    expect(e.max).toBeLessThanOrEqual(b);
    expect(Math.log10(e.min)).toBeLessThan(Math.log10(a) + 0.01 * Math.log10(b / a)); // chega a 1% da ponta (em década)
    expect(Math.log10(e.max)).toBeGreaterThan(Math.log10(b) - 0.01 * Math.log10(b / a));
  });

  it('uniforme e bordas ficam na faixa', () => {
    expect(extremos(uniforme(-63, 63)).max).toBeLessThanOrEqual(63);
    expect(extremos(bordaQuadrante(40)).max).toBeLessThan(40 * (Math.PI / 2) + 1e-3);
  });

  it('ulps conta doubles entre dois números (−0 e +0 juntos)', () => {
    expect(ulps(1, 1 + 2 ** -52)).toBe(1);
    expect(ulps(-0, 0)).toBe(0);
    expect(ulps(-Number.MIN_VALUE, Number.MIN_VALUE)).toBe(2);
    expect(ulps(NaN, NaN)).toBe(0);
    expect(ulps(NaN, 1)).toBe(Infinity);
  });
});
