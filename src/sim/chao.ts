// claude---(sim-chao)
// O chão que a ponta toca: altura e normal em cada (x, z). Plano ou grade (mapa de altura).

import { v, UP } from '../core/vec3.ts';
import type { Vec3 } from '../core/vec3.ts';

// claude---(perf-chao)
/** Altura e normal de uma consulta só, num objeto que o chamador reaproveita (sem alocar). */
export interface AmostraChao {
  altura: number;
  nx: number;
  ny: number;
  nz: number;
}

export interface Chao {
  /** altura do chão em (x, z), m */
  altura(x: number, z: number): number;
  /** normal unitária do chão em (x, z) */
  normal(x: number, z: number): Vec3;
  // claude---(perf-chao)
  /** Opcional: altura e normal juntas, nos MESMOS bits de `altura` e `normal`, preenchendo `saida`. */
  alturaENormal?(x: number, z: number, saida: AmostraChao): void;
}

// claude---(perf-chao)
/** Consulta o chão uma vez; usa `alturaENormal` se o chão tiver, senão cai em `altura` + `normal`. */
export function amostrarChao(chao: Chao, x: number, z: number, saida: AmostraChao): void {
  if (chao.alturaENormal) { chao.alturaENormal(x, z, saida); return; }
  const n = chao.normal(x, z);
  saida.altura = chao.altura(x, z);
  saida.nx = n.x; saida.ny = n.y; saida.nz = n.z;
}

/** Plano horizontal em y = altura. */
export function criarChaoPlano(altura = 0): Chao {
  return {
    altura: () => altura,
    normal: () => UP,
    // claude---(perf-chao)
    alturaENormal: (_x, _z, s) => { s.altura = altura; s.nx = UP.x; s.ny = UP.y; s.nz = UP.z; },
  };
}

/** Plano inclinado y = a·x + b·z + c (usado nos testes). */
export function criarChaoInclinado(a: number, b: number, c = 0): Chao {
  const l = Math.sqrt(a * a + 1 + b * b);
  const n = v(-a / l, 1 / l, -b / l);
  return {
    altura: (x, z) => a * x + b * z + c,
    normal: () => n,
    // claude---(perf-chao)
    alturaENormal: (x, z, s) => { s.altura = a * x + b * z + c; s.nx = n.x; s.ny = n.y; s.nz = n.z; },
  };
}
