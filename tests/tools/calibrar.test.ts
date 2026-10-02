// claude---(calibrar-testes)
import { describe, it, expect } from 'vitest';
import { secaoAurea, perdaFaixa } from '../../src/tools/calibrar/busca.ts';

describe('calibração: busca', () => {
  it('seção áurea acha o mínimo de uma parábola (escala linear)', () => {
    const r = secaoAurea((x) => (x - 0.3) ** 2, 0, 1, 25);
    expect(r.x).toBeCloseTo(0.3, 4);
  });

  it('em escala log, acha o mínimo numa faixa de décadas', () => {
    const r = secaoAurea((x) => Math.log(x / 3e-7) ** 2, 1e-8, 1e-6, 25);
    expect(Math.log(r.x / 3e-7)).toBeCloseTo(0, 3);
  });

  it('nunca devolve pior que o início', () => {
    const r = secaoAurea((x) => (x === 0.5 ? 0 : 1), 0, 1, 3, 0.5);
    expect(r).toMatchObject({ x: 0.5, perda: 0 });
  });

  it('perda: 0 dentro da faixa; fora, (ln da razão até a borda)²', () => {
    expect(perdaFaixa(30, 20, 69)).toBe(0);
    expect(perdaFaixa(10, 20, 69)).toBeCloseTo(Math.log(2) ** 2, 12);
    expect(perdaFaixa(138, 20, 69)).toBeCloseTo(Math.log(2) ** 2, 12);
  });
});
