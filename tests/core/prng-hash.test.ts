// claude---(testes-nucleo)
import { describe, it, expect } from 'vitest';
import { criarPrng, proximo } from '../../src/core/prng.ts';
import { hashNumeros } from '../../src/core/hash.ts';

describe('prng', () => {
  it('mesma semente, mesma sequência; semente diferente, outra', () => {
    const a = criarPrng(42), b = criarPrng(42), c = criarPrng(43);
    const sa = Array.from({ length: 5 }, () => proximo(a));
    expect(Array.from({ length: 5 }, () => proximo(b))).toEqual(sa);
    expect(Array.from({ length: 5 }, () => proximo(c))).not.toEqual(sa);
  });
  it('fica em [0, 1) com média perto de 0,5', () => {
    const p = criarPrng(7);
    let soma = 0;
    for (let i = 0; i < 10000; i++) {
      const x = proximo(p);
      expect(x >= 0 && x < 1).toBe(true);
      soma += x;
    }
    expect(Math.abs(soma / 10000 - 0.5)).toBeLessThan(0.02);
  });
});

describe('hash', () => {
  it('FNV-1a: lista vazia dá a base 811c9dc5', () => {
    expect(hashNumeros([])).toBe('811c9dc5');
  });
  it('é estável e muda com qualquer bit', () => {
    expect(hashNumeros([1, 2.5, -3])).toBe(hashNumeros([1, 2.5, -3]));
    expect(hashNumeros([1, 2.5, -3])).not.toBe(hashNumeros([1, 2.5, -3 + 1e-15]));
    expect(hashNumeros([0])).not.toBe(hashNumeros([-0]));
  });
});
