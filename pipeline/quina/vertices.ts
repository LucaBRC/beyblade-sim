// claude---(quina-pontas)
// Vértices únicos de uma malha de ponta, no referencial do eixo de giro (Y). Unidade: mm. Só medição.
import { limites } from '../malha.ts';

export interface Vert {
  readonly x: number; // relativo ao eixo
  readonly z: number;
  readonly y: number; // relativo ao vértice mais baixo
  readonly r: number;
  readonly fi: number; // azimute, rad
}

export type Eixo = 'origem' | 'caixa';

export interface Vertices {
  readonly v: readonly Vert[];
  readonly yMin: number; // absoluto, antes de subtrair
  readonly centro: { x: number; z: number };
}

/** Vértices sem repetição (arredonda a 1e-4 mm). `origem`: eixo em x=z=0 (dump); `caixa`: centro da caixa (STL, como `recentrar`). */
export function verticesUnicos(tri: Float64Array, eixo: Eixo): Vertices {
  const { min, max } = limites(tri);
  const centro = eixo === 'caixa' ? { x: (min[0] + max[0]) / 2, z: (min[2] + max[2]) / 2 } : { x: 0, z: 0 };
  const vistos = new Set<string>();
  const v: Vert[] = [];
  for (let i = 0; i < tri.length; i += 3) {
    const chave = `${tri[i]!.toFixed(4)},${tri[i + 1]!.toFixed(4)},${tri[i + 2]!.toFixed(4)}`;
    if (vistos.has(chave)) continue;
    vistos.add(chave);
    const x = tri[i]! - centro.x;
    const z = tri[i + 2]! - centro.z;
    v.push({ x, z, y: tri[i + 1]! - min[1], r: Math.hypot(x, z), fi: Math.atan2(z, x) });
  }
  return { v, yMin: min[1], centro };
}

/** Raio externo: o maior raio entre os vértices com y ≤ janela (a parede lateral da ponta). */
export function raioExterno(v: readonly Vert[], janelaY: number): number {
  let m = 0;
  for (const p of v) if (p.y <= janelaY && p.r > m) m = p.r;
  return m;
}
