// claude---(f2b-ligar)
import { describe, expect, it } from 'vitest';
import { restituicaoDoZeta, zetaDaRestituicao } from '../../src/tools/diag/f2b/zeta-restituicao.ts';

describe('ζ do contato macio a partir da restituição do par (oscilador linear amortecido)', () => {
  it('e = 1 não amortece; e → 0 tende ao amortecimento crítico', () => {
    expect(zetaDaRestituicao(1)).toBe(0);
    expect(zetaDaRestituicao(1e-9)).toBeGreaterThan(0.98);
    expect(zetaDaRestituicao(1e-9)).toBeLessThan(1);
  });
  it('ida e volta exata: e(ζ(e)) = e', () => {
    for (const e of [0.2, 0.45, 0.6, 0.8, 0.95]) expect(restituicaoDoZeta(zetaDaRestituicao(e))).toBeCloseTo(e, 12);
  });
  it('cai com e (mais restituição, menos amortecimento)', () => {
    expect(zetaDaRestituicao(0.45)).toBeGreaterThan(zetaDaRestituicao(0.8));
  });
  it('recusa e fora de (0, 1]', () => {
    expect(() => zetaDaRestituicao(0)).toThrow();
    expect(() => zetaDaRestituicao(1.2)).toThrow();
  });
});
