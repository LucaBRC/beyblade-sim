// claude---(sim-chao)
// Chão a partir de uma grade de alturas: altura bilinear; normal bilinear dos gradientes dos nós
// (diferença central), que é contínua entre células. Fora da grade o chão está 1 m abaixo.

import { UP, ZERO } from '../core/vec3.ts';
import type { Vec3 } from '../core/vec3.ts';
import type { Chao, AmostraChao } from './chao.ts';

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

export const FORA_DA_GRADE = -1;

// claude---(perf-chao)
// Caminho quente sem alocação de célula/temporários; mesma ordem das operações em ponto flutuante do
// código anterior, então os bits são idênticos (tests/sim/chao-bits.test.ts).
export function criarChaoGrade(g: Grade): Chao {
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

  // A célula (índice i e pesos fx, fz) é calculada UMA vez por consulta, em variáveis locais de cada função
  // (registradores, nada de objeto); `bilinear` recebe os pesos por argumento.
  function bilinear(a: Float64Array, i: number, fx: number, fz: number): number {
    const a00 = a[i] as number, a10 = a[i + 1] as number;
    const a01 = a[i + n] as number, a11 = a[i + n + 1] as number;
    return (a00 * (1 - fx) + a10 * fx) * (1 - fz) + (a01 * (1 - fx) + a11 * fx) * fz;
  }

  return {
    altura(x, z) {
      const u = (x - origem) / passo;
      const w = (z - origem) / passo;
      if (!(u >= 0 && w >= 0 && u <= n - 1 && w <= n - 1)) return FORA_DA_GRADE;
      const ix = Math.min(n - 2, Math.floor(u));
      const iz = Math.min(n - 2, Math.floor(w));
      return bilinear(alturas, iz * n + ix, u - ix, w - iz);
    },
    normal(x, z): Vec3 {
      const u = (x - origem) / passo;
      const w = (z - origem) / passo;
      if (!(u >= 0 && w >= 0 && u <= n - 1 && w <= n - 1)) return UP;
      const ix = Math.min(n - 2, Math.floor(u));
      const iz = Math.min(n - 2, Math.floor(w));
      const i = iz * n + ix, fx = u - ix, fz = w - iz;
      // (−bx, 1, −bz) normalizado como `norm`: dot em (x·x + y·y) + z·z, escala por 1/l
      const nx = -bilinear(gx, i, fx, fz), nz = -bilinear(gz, i, fx, fz);
      const l = Math.sqrt(nx * nx + 1 * 1 + nz * nz);
      if (!(l > 0)) return ZERO;
      const k = 1 / l;
      return { x: nx * k, y: 1 * k, z: nz * k };
    },
    /** Altura e normal numa consulta só (célula calculada uma vez, nada alocado); preenche `saida`. */
    alturaENormal(x, z, saida) {
      const u = (x - origem) / passo;
      const w = (z - origem) / passo;
      if (!(u >= 0 && w >= 0 && u <= n - 1 && w <= n - 1)) {
        saida.altura = FORA_DA_GRADE; saida.nx = UP.x; saida.ny = UP.y; saida.nz = UP.z;
        return;
      }
      const ix = Math.min(n - 2, Math.floor(u));
      const iz = Math.min(n - 2, Math.floor(w));
      const i = iz * n + ix, fx = u - ix, fz = w - iz;
      const nx = -bilinear(gx, i, fx, fz), nz = -bilinear(gz, i, fx, fz);
      const l = Math.sqrt(nx * nx + 1 * 1 + nz * nz);
      saida.altura = bilinear(alturas, i, fx, fz);
      if (l > 0) { const k = 1 / l; saida.nx = nx * k; saida.ny = 1 * k; saida.nz = nz * k; }
      else { saida.nx = 0; saida.ny = 0; saida.nz = 0; }
    },
  };
}
