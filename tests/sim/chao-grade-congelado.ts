// claude---(perf-chao)
// CÓPIA CONGELADA de src/sim/chao-grade.ts do commit 87b4c8b (antes da otimização): é a referência de bits
// do teste chao-bits.test.ts. Não editar.
// Chão a partir de uma grade de alturas: altura bilinear; normal bilinear dos gradientes dos nós
// (diferença central), que é contínua entre células. Fora da grade o chão está 1 m abaixo.

import { v, norm, UP } from '../../src/core/vec3.ts';
import type { Vec3 } from '../../src/core/vec3.ts';
import type { Chao } from '../../src/sim/chao.ts';

export interface Grade {
  /** amostras por lado; índice = iz·n + ix */
  readonly n: number;
  /** espaçamento, m */
  readonly passo: number;
  /** x e z da amostra (0, 0), m */
  readonly origem: number;
  /** alturas, m */
  readonly alturas: Float64Array;
}

const FORA_DA_GRADE = -1;

export function criarChaoGradeCongelado(g: Grade): Chao {
  const { n, passo, origem, alturas } = g;
  const gx = new Float64Array(n * n);
  const gz = new Float64Array(n * n);
  const h = (ix: number, iz: number): number =>
    alturas[Math.min(n - 1, Math.max(0, iz)) * n + Math.min(n - 1, Math.max(0, ix))] as number;
  for (let iz = 0; iz < n; iz++) {
    for (let ix = 0; ix < n; ix++) {
      gx[iz * n + ix] = (h(ix + 1, iz) - h(ix - 1, iz)) / (2 * passo);
      gz[iz * n + ix] = (h(ix, iz + 1) - h(ix, iz - 1)) / (2 * passo);
    }
  }

  // Célula e pesos bilineares de (x, z); null fora da grade.
  function celula(x: number, z: number): { i: number; fx: number; fz: number } | null {
    const u = (x - origem) / passo;
    const w = (z - origem) / passo;
    if (!(u >= 0 && w >= 0 && u <= n - 1 && w <= n - 1)) return null;
    const ix = Math.min(n - 2, Math.floor(u));
    const iz = Math.min(n - 2, Math.floor(w));
    return { i: iz * n + ix, fx: u - ix, fz: w - iz };
  }
  function bilinear(a: Float64Array, c: { i: number; fx: number; fz: number }): number {
    const a00 = a[c.i] as number, a10 = a[c.i + 1] as number;
    const a01 = a[c.i + n] as number, a11 = a[c.i + n + 1] as number;
    return (a00 * (1 - c.fx) + a10 * c.fx) * (1 - c.fz) + (a01 * (1 - c.fx) + a11 * c.fx) * c.fz;
  }

  return {
    altura(x, z) {
      const c = celula(x, z);
      return c ? bilinear(alturas, c) : FORA_DA_GRADE;
    },
    normal(x, z): Vec3 {
      const c = celula(x, z);
      return c ? norm(v(-bilinear(gx, c), 1, -bilinear(gz, c))) : UP;
    },
  };
}
