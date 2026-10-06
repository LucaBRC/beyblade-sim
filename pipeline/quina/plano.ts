// claude---(assets-medida)
// A face de baixo de uma ponta é plana? Plano de mínimos quadrados nos vértices baixos de dentro (r < rMax). Sem I/O. Unidade: mm.
import type { Vert } from './vertices.ts';

export interface Planaridade {
  readonly n: number;
  readonly rms: number; // resíduo (y) em relação ao melhor plano, mm
  readonly inclinacao: number; // graus
  readonly yMax: number; // altura do ponto mais alto da face acima do mais baixo, mm
}

/** Vértices com r < rMax e y ≤ yBanda (a banda corta a parede e a quina; padrão 0,5 mm). */
export function planaridade(v: readonly Vert[], rMax: number, yBanda = 0.5): Planaridade | null {
  const b = v.filter((p) => p.r < rMax && p.y <= yBanda);
  if (b.length < 4) return null;
  // y = c0 + c1·x + c2·z: equações normais 3×3 por Cramer
  let sx = 0, sz = 0, sxx = 0, sxz = 0, szz = 0, sy = 0, sxy = 0, szy = 0, yMax = 0;
  for (const p of b) {
    sx += p.x; sz += p.z; sxx += p.x * p.x; sxz += p.x * p.z; szz += p.z * p.z; sy += p.y; sxy += p.x * p.y; szy += p.z * p.y;
    yMax = Math.max(yMax, p.y);
  }
  const n = b.length;
  const det = (m: number[][]) => m[0]![0]! * (
    m[1]![1]! * m[2]![2]! - m[1]![2]! * m[2]![1]!
  ) - m[0]![1]! * (m[1]![0]! * m[2]![2]! - m[1]![2]! * m[2]![0]!) + m[0]![2]! * (m[1]![0]! * m[2]![1]! - m[1]![1]! * m[2]![0]!);
  const A = [[n, sx, sz], [sx, sxx, sxz], [sz, sxz, szz]];
  const d = det(A);
  if (Math.abs(d) < 1e-12) return null;
  const col = (k: number, r: number[]) => A.map((l, i) => l.map((x, j) => (j === k ? r[i]! : x)));
  const rhs = [sy, sxy, szy];
  const c = [0, 1, 2].map((k) => det(col(k, rhs)) / d) as [number, number, number];
  let q = 0;
  for (const p of b) q += (p.y - c[0] - c[1] * p.x - c[2] * p.z) ** 2;
  return { n, rms: Math.sqrt(q / n), inclinacao: (Math.atan(Math.hypot(c[1], c[2])) * 180) / Math.PI, yMax };
}
