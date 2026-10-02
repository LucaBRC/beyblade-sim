// claude---(testes-nucleo)
import { describe, it, expect } from 'vitest';
import { v, add, cross, dot, len, norm, baseTangente } from '../../src/core/vec3.ts';
import { fromAxisAngle, fromTo, mul, rotate, conj, IDENT } from '../../src/core/quat.ts';

const perto = (a: { x: number; y: number; z: number }, b: { x: number; y: number; z: number }, casas = 12) => {
  expect(a.x).toBeCloseTo(b.x, casas);
  expect(a.y).toBeCloseTo(b.y, casas);
  expect(a.z).toBeCloseTo(b.z, casas);
};

describe('vec3', () => {
  it('produto vetorial segue a mão direita', () => {
    perto(cross(v(1, 0, 0), v(0, 1, 0)), v(0, 0, 1));
  });
  it('norm devolve unitário e zero para o vetor nulo', () => {
    expect(len(norm(v(3, 4, 0)))).toBeCloseTo(1, 15);
    perto(norm(v(0, 0, 0)), v(0, 0, 0));
  });
  it('baseTangente é ortonormal com a normal', () => {
    for (const n of [v(0, 1, 0), norm(v(1, 2, 3)), v(1, 0, 0)]) {
      const [t1, t2] = baseTangente(n);
      expect(dot(t1, n)).toBeCloseTo(0, 14);
      expect(dot(t2, n)).toBeCloseTo(0, 14);
      expect(dot(t1, t2)).toBeCloseTo(0, 14);
      expect(len(t1)).toBeCloseTo(1, 14);
      expect(len(t2)).toBeCloseTo(1, 14);
    }
  });
});

describe('quat', () => {
  it('90° em torno de +Y leva +X a −Z', () => {
    perto(rotate(fromAxisAngle(v(0, 1, 0), Math.PI / 2), v(1, 0, 0)), v(0, 0, -1));
  });
  it('mul compõe: rotate(a·b, x) = rotate(a, rotate(b, x))', () => {
    const a = fromAxisAngle(norm(v(1, 1, 0)), 0.7);
    const b = fromAxisAngle(norm(v(0, 1, 2)), -1.3);
    const x = v(0.3, -2, 5);
    perto(rotate(mul(a, b), x), rotate(a, rotate(b, x)));
  });
  it('conj desfaz a rotação', () => {
    const q = fromAxisAngle(norm(v(2, -1, 1)), 2.1);
    perto(rotate(conj(q), rotate(q, v(1, 2, 3))), v(1, 2, 3));
  });
  it('fromTo leva a em b, inclusive no caso oposto', () => {
    const a = norm(v(0.2, 1, -0.4));
    for (const b of [norm(v(1, 0.1, 0)), v(0, 1, 0), v(-a.x, -a.y, -a.z)]) perto(rotate(fromTo(a, b), a), b);
    perto(rotate(fromTo(v(0, 1, 0), v(0, 1, 0)), v(1, 0, 0)), rotate(IDENT, v(1, 0, 0)));
  });
  it('rotate preserva o comprimento', () => {
    const q = fromAxisAngle(norm(v(1, 2, 3)), 4);
    expect(len(rotate(q, v(3, 4, 12)))).toBeCloseTo(13, 12);
    perto(add(v(0, 0, 0), rotate(q, v(0, 0, 0))), v(0, 0, 0));
  });
});
