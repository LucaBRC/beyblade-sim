// claude---(assets-medida)
// Corpos desconexos de uma malha de triângulos (soldando vértices idênticos) e a caixa/volume de cada um. Só medição. Unidade: a do arquivo.
export interface Corpo {
  readonly nTri: number;
  readonly min: readonly [number, number, number];
  readonly max: readonly [number, number, number];
  /** volume assinado (soma dos tetraedros com a origem); positivo se as normais apontam para fora */
  readonly volume: number;
  readonly triangulos: Float64Array;
}

/** Separa a malha em corpos conexos por vértice compartilhado (soldagem a `casas` decimais). Ordenado por nTri decrescente. */
export function corpos(tri: Float64Array, casas = 3): Corpo[] {
  const n = tri.length / 9;
  const pai = new Int32Array(n).map((_, i) => i);
  const achar = (a: number): number => {
    while (pai[a] !== a) {
      pai[a] = pai[pai[a]!]!;
      a = pai[a]!;
    }
    return a;
  };
  const dono = new Map<string, number>();
  for (let t = 0; t < n; t++) {
    for (let k = 0; k < 3; k++) {
      const o = 9 * t + 3 * k;
      const chave = `${tri[o]!.toFixed(casas)},${tri[o + 1]!.toFixed(casas)},${tri[o + 2]!.toFixed(casas)}`;
      const d = dono.get(chave);
      if (d === undefined) dono.set(chave, t);
      else {
        const a = achar(d), b = achar(t);
        if (a !== b) pai[b] = a;
      }
    }
  }
  const grupos = new Map<number, number[]>();
  for (let t = 0; t < n; t++) {
    const r = achar(t);
    const g = grupos.get(r);
    if (g) g.push(t);
    else grupos.set(r, [t]);
  }
  const saida: Corpo[] = [];
  for (const ts of grupos.values()) {
    const o = new Float64Array(9 * ts.length);
    const min: [number, number, number] = [Infinity, Infinity, Infinity];
    const max: [number, number, number] = [-Infinity, -Infinity, -Infinity];
    let vol = 0;
    ts.forEach((t, i) => {
      for (let k = 0; k < 9; k++) {
        const v = tri[9 * t + k]!;
        o[9 * i + k] = v;
        const c = k % 3;
        if (v < min[c]!) min[c] = v;
        if (v > max[c]!) max[c] = v;
      }
      const a = 9 * i;
      vol += (
        o[a]! * (
          o[a + 4]! * o[a + 8]! - o[a + 5]! * o[a + 7]!
        ) - o[a + 1]! * (o[a + 3]! * o[a + 8]! - o[a + 5]! * o[a + 6]!) + o[a + 2]! * (o[a + 3]! * o[a + 7]! - o[a + 4]! * o[a + 6]!)
      ) / 6;
    });
    saida.push({ nTri: ts.length, min, max, volume: vol, triangulos: o });
  }
  return saida.sort((a, b) => b.nTri - a.nTri);
}
