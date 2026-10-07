// claude---(leva-thingiverse)
// As 16 peças do Thingiverse: a orientação (rotação própria, sem espelhar), o STL de física gravado no acervo e as medidas contra a Fandom.
import { describe, expect, it } from 'vitest';
import { limites } from '../../pipeline/malha.ts';
import { propriedadesMassa } from '../../pipeline/massa.ts';
import { orientar } from '../../pipeline/orientar-thingiverse.ts';

describe('orientar: rotação própria', () => {
  // tetraedro quiral (sem simetria de espelho) com as normais para fora: o volume com sinal só se mantém sem espelhar
  const A = [0, 0, 0], B = [3, 0, 0], C = [0, 2, 0], D = [0, 0, 1];
  const tetra = Float64Array.from([...A, ...C, ...B, ...A, ...B, ...D, ...A, ...D, ...C, ...B, ...C, ...D]);
  for (const modo of ['reto', 'inv'] as const) {
    it(`${modo}: o volume com sinal e as dimensões se mantêm; fundo em y = 0`, () => {
      const antes = propriedadesMassa(tetra);
      const { total } = orientar([tetra], modo);
      const depois = propriedadesMassa(total);
      expect(depois.volume).toBeCloseTo(antes.volume, 3);
      expect(antes.volume).toBeGreaterThan(0);
      expect(limites(total).min[1]).toBeCloseTo(0, 6);
      // as 3 dimensões trocam de eixo: x fica, y vira z (modo reto) ou z (inv)
      const c = limites(total);
      expect([c.max[0]! - c.min[0]!, c.max[1]! - c.min[1]!, c.max[2]! - c.min[2]!].sort()).toEqual([1, 2, 3].map((v) => expect.closeTo(v, 3)));
    });
  }

  it('o modo inv vira a peça de cabeça para baixo: o que estava em z máximo vai para y = 0', () => {
    // o ápice D (única ponta em z = 1) vai para y = 0; A, B e C (z = 0) ficam em y = 1
    const { total } = orientar([tetra], 'inv');
    const ys = Array.from({ length: total.length / 3 }, (_, k) => total[3 * k + 1]!);
    expect(ys.filter((y) => Math.abs(y) < 1e-6)).toHaveLength(3); // D aparece em 3 triângulos
    expect(ys.filter((y) => Math.abs(y - 1) < 1e-6)).toHaveLength(9);
  });
});
