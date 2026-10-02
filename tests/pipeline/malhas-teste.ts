// claude---(massa-aberta)
// Malhas sintéticas para os testes de massa: caixa, esfera (normais para fora) e remoção de faces.

/** Caixa [x0,x0+a]×[y0,y0+b]×[z0,z0+c], 12 triângulos, normais para fora; os 2 últimos são a face x+. */
export function caixa(x0: number, y0: number, z0: number, a: number, b: number, c: number): Float64Array {
  const p = (i: number, j: number, k: number): number[] => [x0 + i * a, y0 + j * b, z0 + k * c];
  const quads = [
    [p(0, 0, 0), p(0, 1, 0), p(1, 1, 0), p(1, 0, 0)], // z-
    [p(0, 0, 1), p(1, 0, 1), p(1, 1, 1), p(0, 1, 1)], // z+
    [p(0, 0, 0), p(1, 0, 0), p(1, 0, 1), p(0, 0, 1)], // y-
    [p(0, 1, 0), p(0, 1, 1), p(1, 1, 1), p(1, 1, 0)], // y+
    [p(0, 0, 0), p(0, 0, 1), p(0, 1, 1), p(0, 1, 0)], // x-
    [p(1, 0, 0), p(1, 1, 0), p(1, 1, 1), p(1, 0, 1)], // x+
  ];
  const out: number[] = [];
  for (const [q0, q1, q2, q3] of quads) for (const tri of [[q0, q1, q2], [q0, q2, q3]]) for (const v of tri) out.push(...v!);
  return new Float64Array(out);
}

/** Caixa sem a face x+ (os 2 últimos triângulos). */
export const caixaSemFace = (...args: Parameters<typeof caixa>): Float64Array => caixa(...args).slice(0, -18);

/** Esfera UV de raio r em torno de (cx,cy,cz), `n` faixas de latitude e 2n de longitude, normais para fora. */
export function esfera(r: number, n: number, cx = 0, cy = 0, cz = 0): Float64Array {
  const ponto = (i: number, j: number): number[] => {
    const th = (Math.PI * i) / n, ph = (2 * Math.PI * j) / (2 * n);
    return [cx + r * Math.sin(th) * Math.cos(ph), cy + r * Math.cos(th), cz + r * Math.sin(th) * Math.sin(ph)];
  };
  const out: number[] = [];
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < 2 * n; j++) {
      const [a, b, c, d] = [ponto(i, j), ponto(i + 1, j), ponto(i + 1, j + 1), ponto(i, j + 1)] as [number[], number[], number[], number[]];
      // anti-horário visto de fora: o polo (i=0) e o outro polo degeneram um dos triângulos
      if (i > 0) out.push(...a, ...d, ...b);
      if (i < n - 1) out.push(...b, ...d, ...c);
    }
  }
  return new Float64Array(out);
}
