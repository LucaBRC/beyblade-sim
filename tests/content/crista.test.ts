// claude---(estadio-real)
import { describe, it, expect } from 'vitest';
import { relevoCrista } from '../../src/content/crista.ts';

const C = { raio: 125, altura: 2.12, largura: 6 };

describe('relevoCrista (cosseno elevado)', () => {
  it('pico = altura em r = raio; metade em ±L/4; zero a partir de ±L/2', () => {
    expect(relevoCrista(125, C)).toBeCloseTo(2.12, 12);
    expect(relevoCrista(125 + 1.5, C)).toBeCloseTo(1.06, 12);
    expect(relevoCrista(125 - 1.5, C)).toBeCloseTo(1.06, 12);
    expect(relevoCrista(128, C)).toBe(0);
    expect(relevoCrista(122, C)).toBe(0);
    expect(relevoCrista(0, C)).toBe(0);
    expect(relevoCrista(200, C)).toBe(0);
  });

  it('é simétrica, nunca negativa e nunca passa da altura', () => {
    for (let d = 0; d <= 4; d += 0.1) {
      expect(relevoCrista(125 + d, C)).toBeCloseTo(relevoCrista(125 - d, C), 12);
      expect(relevoCrista(125 + d, C)).toBeGreaterThanOrEqual(0);
      expect(relevoCrista(125 + d, C)).toBeLessThanOrEqual(2.12 + 1e-12);
    }
  });

  it('forma crista local sobre a rampa (inclinação máxima A·π/L > tan 21,4°) nos extremos das faixas do dado', () => {
    const rampa = Math.tan((21.4 * Math.PI) / 180);
    for (const [altura, largura] of [[1.5, 3], [1.5, 9], [3, 3], [3, 9]] as const) {
      expect((altura * Math.PI) / largura).toBeGreaterThan(rampa);
    }
  });
});
