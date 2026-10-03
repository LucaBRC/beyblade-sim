// claude---(degrau-contorno)
// Degrau no contorno com as duas vizinhas a ±1,5 mm: a diferença central media a parede do degrau (8 mm em 3 mm, acima do
// teto de 60°) e a normal subia a 60°: o "dy no teto", ~40% do Σjn·|n_y| no último 0,5 s antes da saída (P × L).
import { describe, it, expect } from 'vitest';
import type { FaixaContorno } from '../../src/sim/bey-spec.ts';
import { normalNoPonto, normalNaFace } from '../../src/sim/contorno.ts';
import { specTeste } from './apoio.ts';

const N = 64;
function faixas(y0: number, altura: number, n: number, raio: (yMeio: number) => number): FaixaContorno[] {
  return Array.from({ length: n }, (_, k) => {
    const a = y0 + k * altura, r = raio(a + altura / 2);
    return { y0: a, y1: a + altura, raios: new Array<number>(N).fill(r), materiais: new Array(N).fill('metal') };
  });
}

describe('normal num degrau do contorno', () => {
  // faixas de 1 mm de 12 a 24 mm; raio 20 mm abaixo de 18 mm e 28 mm de 18 mm para cima
  const degrau = specTeste({ contorno: faixas(0.012, 0.001, 12, (y) => (y < 0.018 ? 0.020 : 0.028)) });

  it('logo abaixo do degrau (y = 17,5 mm) a face é a do lado liso: normal horizontal', () => {
    const n = normalNoPonto(degrau, 0.0175, 0.3);
    expect(Math.abs(n.y)).toBeLessThan(1e-12);
    expect(normalNaFace(degrau, 0.0175, 0.3)).not.toBeNull();
  });

  it('logo acima do degrau (y = 18,5 mm) também', () => {
    expect(Math.abs(normalNoPonto(degrau, 0.0185, 0.3).y)).toBeLessThan(1e-12);
  });

  it('cone liso (dr/dy = −2/3): a diferença central de sempre', () => {
    const cone = specTeste({ contorno: faixas(0.012, 0.001, 12, (y) => 0.026 - (2 / 3) * (y - 0.012)) });
    const n = normalNoPonto(cone, 0.018, 0);
    // normal ∝ (1, −dr/dy, 0) = (1, 2/3, 0) em θ = 0
    expect(n.y / n.x).toBeCloseTo(2 / 3, 12);
  });
});
