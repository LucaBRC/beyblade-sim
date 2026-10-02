// claude---(vfx)
// Percentil por posto mais próximo: sempre uma amostra medida; extremos e vetor vazio definidos.
import { describe, it, expect } from 'vitest';
import { percentil, resumir } from '../../src/tools/diag/percentis.ts';

const de1a100 = Array.from({ length: 100 }, (_, i) => i + 1);

describe('percentil (posto mais próximo)', () => {
  it('em 1..100 o pK é K; p99,5 cai no posto 100', () => {
    expect(percentil(de1a100, 50)).toBe(50);
    expect(percentil(de1a100, 85)).toBe(85);
    expect(percentil(de1a100, 97)).toBe(97);
    expect(percentil(de1a100, 99.5)).toBe(100);
    expect(percentil(de1a100, 100)).toBe(100);
  });
  it('com poucas amostras p99,5 é o máximo, e p muito baixo é o mínimo', () => {
    expect(percentil([3, 7, 9], 99.5)).toBe(9);
    expect(percentil([3, 7, 9], 0.1)).toBe(3);
  });
  it('recusa p fora de (0, 100] e devolve NaN no vazio', () => {
    expect(() => percentil(de1a100, 0)).toThrow();
    expect(() => percentil(de1a100, 101)).toThrow();
    expect(percentil([], 50)).toBeNaN();
  });
  it('resumir ordena uma cópia e não muda a entrada', () => {
    const entrada = [5, 1, 3];
    const r = resumir(entrada);
    expect(entrada).toEqual([5, 1, 3]);
    expect(r).toMatchObject({ n: 3, min: 1, max: 5 });
    expect(r.p.p50).toBe(3);
  });
});
