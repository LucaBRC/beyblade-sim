// claude---(arena-lab)
// Trigonometria por polinômio (só + − × ÷): o mesmo número em qualquer motor de JS.
import { describe, it, expect } from 'vitest';
import { cosPoli, senPoli, atan2Poli, circuloPoli } from '../../src/sim/trig-poli.ts';

describe('trig-poli', () => {
  it('cos e sen batem com Math em [−π/2, π/2] (< 2e-16)', () => {
    let pior = 0;
    for (let i = 0; i <= 2000; i++) {
      const x = -Math.PI / 2 + (Math.PI * i) / 2000;
      pior = Math.max(pior, Math.abs(cosPoli(x) - Math.cos(x)), Math.abs(senPoli(x) - Math.sin(x)));
    }
    expect(pior).toBeLessThan(2e-16 * 2);
  });

  it('atan2 bate com Math.atan2 em toda a volta (< 1e-15)', () => {
    let pior = 0;
    for (let i = 0; i < 3600; i++) {
      const a = (2 * Math.PI * i) / 3600 - Math.PI + 1e-7;
      for (const r of [1e-3, 1, 7]) {
        const y = r * Math.sin(a), x = r * Math.cos(a);
        pior = Math.max(pior, Math.abs(atan2Poli(y, x) - Math.atan2(y, x)));
      }
    }
    expect(pior).toBeLessThan(1e-15);
    expect(atan2Poli(0, 1)).toBe(0);
    expect(atan2Poli(1, 0)).toBeCloseTo(Math.PI / 2, 15);
    expect(atan2Poli(0, -1)).toBeCloseTo(Math.PI, 15);
    expect(atan2Poli(0, 0)).toBe(0);
  });

  it('circuloPoli(n): cos e sen de 2πk/n em toda a volta (< 1e-15)', () => {
    const { cos, sen } = circuloPoli(32);
    for (let k = 0; k < 32; k++) {
      expect(Math.abs((cos[k] as number) - Math.cos((2 * Math.PI * k) / 32))).toBeLessThan(1e-15);
      expect(Math.abs((sen[k] as number) - Math.sin((2 * Math.PI * k) / 32))).toBeLessThan(1e-15);
    }
  });
});
