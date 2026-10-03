// claude---(tigela-spline)
// Mínimos quadrados não negativos (Lawson e Hanson, "Solving Least Squares Problems", 1974, cap. 23):
// min ‖A·x − b‖ com x ≥ 0. Para sistemas pequenos (dezenas de incógnitas); o passo livre resolve as
// equações normais por eliminação de Gauss com pivô parcial.

/** Resolve M·x = v (M quadrada, n×n, por linhas). Lança erro se M for singular. */
export function resolverLinear(M: number[][], v: number[]): number[] {
  const n = v.length;
  const a = M.map((linha, i) => [...linha, v[i]!]);
  for (let c = 0; c < n; c++) {
    let p = c;
    for (let i = c + 1; i < n; i++) if (Math.abs(a[i]![c]!) > Math.abs(a[p]![c]!)) p = i;
    if (!(Math.abs(a[p]![c]!) > 1e-300)) throw new Error('resolverLinear: matriz singular');
    [a[c], a[p]] = [a[p]!, a[c]!];
    for (let i = c + 1; i < n; i++) {
      const f = a[i]![c]! / a[c]![c]!;
      for (let j = c; j <= n; j++) a[i]![j]! -= f * a[c]![j]!;
    }
  }
  const x = new Array<number>(n).fill(0);
  for (let i = n - 1; i >= 0; i--) {
    let s = a[i]![n]!;
    for (let j = i + 1; j < n; j++) s -= a[i]![j]! * x[j]!;
    x[i] = s / a[i]![i]!;
  }
  return x;
}

/** Mínimos quadrados sem restrição só nas colunas `livres` (as outras ficam em 0). */
function quadradosLivres(A: number[][], b: number[], livres: number[]): number[] {
  const M = livres.map((j) => livres.map((k) => A.reduce((s, linha) => s + linha[j]! * linha[k]!, 0)));
  const v = livres.map((j) => A.reduce((s, linha, i) => s + linha[j]! * b[i]!, 0));
  return resolverLinear(M, v);
}

/** x ≥ 0 que minimiza ‖A·x − b‖ (A por linhas, m×n). `maxIteracoes` é a trava contra laço sem fim. */
export function nnls(A: number[][], b: number[], maxIteracoes = 500): number[] {
  const n = A[0]!.length;
  const x = new Array<number>(n).fill(0);
  const livre = new Array<boolean>(n).fill(false);
  const tol = 1e-12;
  for (let it = 0; it < maxIteracoes; it++) {
    const r = b.map((bi, i) => bi - A[i]!.reduce((s, aij, j) => s + aij * x[j]!, 0));
    const w = Array.from({ length: n }, (_, j) => A.reduce((s, linha, i) => s + linha[j]! * r[i]!, 0));
    let j = -1;
    for (let k = 0; k < n; k++) if (!livre[k] && w[k]! > tol && (j < 0 || w[k]! > w[j]!)) j = k;
    if (j < 0) return x;
    livre[j] = true;
    for (let interno = 0; interno < maxIteracoes; interno++) {
      const P = livre.flatMap((l, k) => (l ? [k] : []));
      const zP = quadradosLivres(A, b, P);
      if (zP.every((z) => z > 0)) { P.forEach((k, i) => (x[k] = zP[i]!)); break; }
      let alfa = Infinity;
      P.forEach((k, i) => { if (zP[i]! <= 0) alfa = Math.min(alfa, x[k]! / (x[k]! - zP[i]!)); });
      P.forEach((k, i) => {
        x[k] = x[k]! + alfa * (zP[i]! - x[k]!);
        if (x[k]! <= tol) { x[k] = 0; livre[k] = false; }
      });
    }
  }
  throw new Error(`nnls: não convergiu em ${maxIteracoes} iterações`);
}
