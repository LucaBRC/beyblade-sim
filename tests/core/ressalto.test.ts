// claude---(crista-normal)
import { describe, it, expect } from 'vitest';
import { relevoRessalto } from '../../src/core/ressalto.ts';
import type { RelevoComDerivada } from '../../src/core/ressalto.ts';

const C = { raio: 125, altura: 2.12, flancoDentro: 2.5, flancoFora: 17 };
const out: RelevoComDerivada = { valor: 0, deriv: 0 };

describe('relevo do ressalto', () => {
  it('pico no raio, zero fora dos flancos', () => {
    expect(relevoRessalto(125, C, out).valor).toBeCloseTo(2.12, 12);
    expect(relevoRessalto(125 - 2.5, C, out)).toEqual({ valor: 0, deriv: 0 });
    expect(relevoRessalto(125 + 17, C, out)).toEqual({ valor: 0, deriv: 0 });
    expect(relevoRessalto(0, C, out)).toEqual({ valor: 0, deriv: 0 });
  });
  it('a derivada é a da diferença central do valor (±1e-6 mm), dos dois lados', () => {
    for (let r = 122.6; r < 141.9; r += 0.37) {
      const d = (relevoRessalto(r + 1e-6, C, { valor: 0, deriv: 0 }).valor - relevoRessalto(r - 1e-6, C, { valor: 0, deriv: 0 }).valor) / 2e-6;
      expect(relevoRessalto(r, C, out).deriv).toBeCloseTo(d, 5);
    }
  });
  it('a derivada é contínua no pico e nos pés (smoothstep: s\' = 0 nas pontas)', () => {
    expect(relevoRessalto(125, C, out).deriv).toBe(0);
    expect(Math.abs(relevoRessalto(122.5 + 1e-9, C, out).deriv)).toBeLessThan(1e-6);
    expect(Math.abs(relevoRessalto(142 - 1e-9, C, out).deriv)).toBeLessThan(1e-6);
  });
});
