// claude---(crista-ressalto)
import { describe, expect, it } from 'vitest';
import { relevoRessalto } from '../../src/content/crista.ts';

const C = { raio: 125, altura: 2.12, flancoDentro: 1.5, flancoFora: 12 }; // mm
const DECLIVE_TIGELA = 0.28; // mm/mm em r ≈ 125–137 mm (pesquisa de 02-10, anéis do bb_1)

describe('Tornado Ridge em ressalto', () => {
  it('pico de altura A no raio da crista e zero fora dos flancos', () => {
    expect(relevoRessalto(125, C)).toBeCloseTo(2.12, 12);
    expect(relevoRessalto(125 - 1.5, C)).toBe(0);
    expect(relevoRessalto(125 + 12, C)).toBe(0);
    expect(relevoRessalto(100, C)).toBe(0);
  });
  it('contínua e sem quina nos encontros (derivada zero nas pontas e no pico)', () => {
    const d = (r: number) => (relevoRessalto(r + 1e-6, C) - relevoRessalto(r - 1e-6, C)) / 2e-6;
    for (const r of [125 - 1.5, 125, 125 + 12]) expect(Math.abs(d(r))).toBeLessThan(1e-4);
  });
  it('sem vale atrás da crista: a descida de fora é mais suave que a subida da tigela', () => {
    let maxDescida = 0;
    for (let r = 125; r < 137; r += 0.01) maxDescida = Math.max(maxDescida, relevoRessalto(r, C) - relevoRessalto(r + 0.01, C));
    expect(maxDescida / 0.01).toBeLessThanOrEqual(DECLIVE_TIGELA);
  });
  it('subida curta por dentro e descida longa por fora: nunca negativo nem acima da altura', () => {
    for (let r = 120; r < 140; r += 0.05) {
      expect(relevoRessalto(r, C)).toBeGreaterThanOrEqual(0);
      expect(relevoRessalto(r, C)).toBeLessThanOrEqual(2.12 + 1e-12);
    }
    expect(relevoRessalto(125 - 0.75, C)).toBeCloseTo(1.06, 12); // meio da subida: smoothstep(½) = ½
    expect(relevoRessalto(125 + 6, C)).toBeCloseTo(1.06, 12); // meio da descida
  });
});
