// claude---(assets-medida)
// Dois corpos são a mesma malha? Compara os vértices em (y, r), que não muda com rotação em torno do eixo nem com espelho.
// Sem I/O. Unidade: mm.
export interface Identidade {
  readonly n: number; // vértices únicos do corpo A
  /** fração dos vértices de A com um de B a menos de `tol` (e vice-versa: vale o menor dos dois lados) */
  readonly fracao: number;
  readonly max: number; // pior distância entre os dois lados (Hausdorff dos vértices), mm; limitada a `alcance`
}

/** Vértices únicos como (y acima do mais baixo, r em torno do eixo em x = z = 0). `eixo` em x,z. */
export function paresYR(tri: Float64Array, eixoY = 1): [number, number][] {
  const e = [0, 1, 2].filter((k) => k !== eixoY) as [number, number];
  const vistos = new Set<string>();
  const v: [number, number][] = [];
  let ymin = Infinity;
  for (let i = 0; i < tri.length; i += 3) ymin = Math.min(ymin, tri[i + eixoY]!);
  for (let i = 0; i < tri.length; i += 3) {
    const chave = `${tri[i]!.toFixed(3)},${tri[i + 1]!.toFixed(3)},${tri[i + 2]!.toFixed(3)}`;
    if (vistos.has(chave)) continue;
    vistos.add(chave);
    v.push([tri[i + eixoY]! - ymin, Math.hypot(tri[i + e[0]]!, tri[i + e[1]]!)]);
  }
  return v;
}

function grade(p: readonly (readonly [number, number])[], h: number): Map<string, [number, number][]> {
  const g = new Map<string, [number, number][]>();
  for (const q of p) {
    const k = `${Math.round(q[0] / h)},${Math.round(q[1] / h)}`;
    const l = g.get(k);
    if (l) l.push([q[0], q[1]]);
    else g.set(k, [[q[0], q[1]]]);
  }
  return g;
}

/** Distância de cada ponto de `a` ao mais próximo de `b` (cortada em `alcance`). */
export function distancias(a: readonly (readonly [number, number])[], b: readonly (readonly [number, number])[], alcance: number): number[] {
  const g = grade(b, alcance);
  return a.map((p) => {
    const i = Math.round(p[0] / alcance), j = Math.round(p[1] / alcance);
    let m = alcance;
    for (let di = -1; di <= 1; di++) for (let dj = -1; dj <= 1; dj++) for (
      const q of g.get(`${i + di},${j + dj}`) ?? []
    ) m = Math.min(m, Math.hypot(p[0] - q[0], p[1] - q[1]));
    return m;
  });
}

export function compararYR(a: Float64Array, b: Float64Array, tol = 0.01, alcance = 1, eixoYa = 1, eixoYb = 1): Identidade {
  const pa = paresYR(a, eixoYa), pb = paresYR(b, eixoYb);
  const da = distancias(pa, pb, alcance), db = distancias(pb, pa, alcance);
  const f = (d: number[]) => d.filter((x) => x < tol).length / Math.max(1, d.length);
  // claude---(confiavel-geometria) laço em vez de Math.max(...): malha grande estourava a pilha
  let max = -Infinity;
  for (const x of da) if (x > max) max = x;
  for (const x of db) if (x > max) max = x;
  return { n: pa.length, fracao: Math.min(f(da), f(db)), max };
}
