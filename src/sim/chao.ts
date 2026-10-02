// claude---(sim-chao)
// O chão que a ponta toca: altura e normal em cada (x, z). Plano ou grade (mapa de altura).

import { v, UP } from '../core/vec3.ts';
import type { Vec3 } from '../core/vec3.ts';

export interface Chao {
  /** altura do chão em (x, z), m */
  altura(x: number, z: number): number;
  /** normal unitária do chão em (x, z) */
  normal(x: number, z: number): Vec3;
}

/** Plano horizontal em y = altura. */
export function criarChaoPlano(altura = 0): Chao {
  return { altura: () => altura, normal: () => UP };
}

/** Plano inclinado y = a·x + b·z + c (usado nos testes). */
export function criarChaoInclinado(a: number, b: number, c = 0): Chao {
  const l = Math.sqrt(a * a + 1 + b * b);
  const n = v(-a / l, 1 / l, -b / l);
  return { altura: (x, z) => a * x + b * z + c, normal: () => n };
}
