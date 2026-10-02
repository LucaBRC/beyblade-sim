// claude---(ar-geometrico)
// O coeficiente do ar (disco laminar de Cochran) sai da geometria e de fisica.arFormato.
import { describe, it, expect } from 'vitest';
import { compilarBey } from '../../src/content/compilar-bey.ts';
import { validarModulos } from '../../src/content/carregar.ts';
import type { Dados } from '../../src/content/carregar.ts';
import { RHO_AR, NU_AR } from '../../src/content/arrasto-ar.ts';
import { modulosMinimos } from './fixtures.ts';

const carregar = (): Dados => {
  const d = validarModulos(modulosMinimos());
  expect(d.erros).toEqual([]);
  return d;
};
const R = 0.023; // raio da roda no fixture: o maior do contorno
const c1 = 1.935 * RHO_AR * Math.sqrt(NU_AR) * R ** 4;

describe('arrasto do ar compilado', () => {
  it('arFormato = 1, r = 23 mm, ω = 500 rad/s: M ≈ 2,8e-5 N·m (±5%)', () => {
    const d = carregar();
    d.tuning['fisica.arFormato'] = 1;
    const { ar } = compilarBey('b1', d);
    const M = ar.c * 500 * Math.sqrt(500);
    expect(Math.abs(M - 2.8e-5) / 2.8e-5).toBeLessThan(0.05);
    expect(ar.c).toBeCloseTo(c1, 18);
  });

  it('c é proporcional a arFormato; o padrão sem tuning é a média geométrica da faixa [1, 8]', () => {
    const d = carregar();
    d.tuning['fisica.arFormato'] = 4;
    expect(compilarBey('b1', d).ar.c).toBeCloseTo(4 * c1, 18);
    expect(compilarBey('b1', carregar()).ar.c).toBeCloseTo(Math.sqrt(8) * c1, 18);
  });

  it('constantes do ar a 20 °C', () => {
    expect(RHO_AR).toBeCloseTo(1.204, 6);
    expect(NU_AR).toBeCloseTo(1.516e-5, 12);
  });
});
