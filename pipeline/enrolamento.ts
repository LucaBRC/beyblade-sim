// claude---(massa-aberta)
// Número de enrolamento generalizado (Jacobson et al. 2013): w(p) = Σ Ω_i / 4π, com Ω_i o ângulo sólido de cada
// triângulo visto de p (Van Oosterom–Strackee). Vale 1 dentro de um sólido fechado e varia contínuo perto de buracos.
// A árvore agrupa triângulos distantes num dipolo (Barill et al. 2018, ordem 0); `enrolamentoExato` soma tudo.

const QUATRO_PI = 4 * Math.PI;
const TAMANHO_FOLHA = 8;
/** o dipolo só vale se |p − c| > BETA · raio do grupo */
const BETA = 3;
const NO = 7; // por nó: vetor de área (3), centro (3), raio²

/** Ω/4π de um triângulo com vértices a, b, c relativos ao ponto de consulta; positivo se o ponto está atrás da normal. */
function enrolamentoDoTriangulo(ax: number, ay: number, az: number, bx: number, by: number, bz: number, cx: number, cy: number, cz: number): number {
  const la = Math.sqrt(ax * ax + ay * ay + az * az), lb = Math.sqrt(bx * bx + by * by + bz * bz), lc = Math.sqrt(cx * cx + cy * cy + cz * cz);
  const triplo = ax * (by * cz - bz * cy) + ay * (bz * cx - bx * cz) + az * (bx * cy - by * cx);
  const den = la * lb * lc + (ax * bx + ay * by + az * bz) * lc + (bx * cx + by * cy + bz * cz) * la + (cx * ax + cy * ay + cz * az) * lb;
  return (2 * Math.atan2(triplo, den)) / QUATRO_PI;
}

function somaTriangulos(tri: Float64Array, de: number, ate: number, x: number, y: number, z: number): number {
  let w = 0;
  for (let t = de; t < ate; t++) {
    const o = 9 * t;
    w += enrolamentoDoTriangulo(
      tri[o]! - x, tri[o + 1]! - y, tri[o + 2]! - z, tri[o + 3]! - x, tri[o + 4]! - y, tri[o + 5]! - z, tri[o + 6]! - x, tri[o + 7]! - y, tri[o + 8]! - z);
  }
  return w;
}

export const enrolamentoExato = (tri: Float64Array, x: number, y: number, z: number): number => somaTriangulos(tri, 0, tri.length / 9, x, y, z);

export interface Arvore {
  /** triângulos já na ordem das folhas */
  readonly tri: Float64Array;
  /** por nó: triângulos [inicio, fim); filho esquerdo e direito (−1 = folha) */
  readonly inicio: Int32Array; readonly fim: Int32Array; readonly esq: Int32Array; readonly dir: Int32Array;
  readonly dipolo: Float64Array;
}

/** Dipolo de um grupo: vetor de área somado, centro ponderado pela área e raio² até o vértice mais distante. */
function dipoloDoGrupo(tri: Float64Array, de: number, ate: number): number[] {
  let nx = 0, ny = 0, nz = 0, area = 0, sx = 0, sy = 0, sz = 0, mx = 0, my = 0, mz = 0;
  for (let t = de; t < ate; t++) {
    const p = (i: number): number => tri[9 * t + i]!;
    const [u0, u1, u2, v0, v1, v2] = [p(3) - p(0), p(4) - p(1), p(5) - p(2), p(6) - p(0), p(7) - p(1), p(8) - p(2)];
    const [ax, ay, az] = [(u1 * v2 - u2 * v1) / 2, (u2 * v0 - u0 * v2) / 2, (u0 * v1 - u1 * v0) / 2];
    const al = Math.sqrt(ax * ax + ay * ay + az * az);
    const [gx, gy, gz] = [(p(0) + p(3) + p(6)) / 3, (p(1) + p(4) + p(7)) / 3, (p(2) + p(5) + p(8)) / 3];
    nx += ax; ny += ay; nz += az; area += al;
    sx += al * gx; sy += al * gy; sz += al * gz;
    mx += gx; my += gy; mz += gz;
  }
  const m = ate - de;
  const c = area > 0 ? [sx / area, sy / area, sz / area] : [mx / m, my / m, mz / m];
  let r2 = 0;
  for (let t = de; t < ate; t++) {
    for (let v = 0; v < 3; v++) {
      const o = 9 * t + 3 * v;
      r2 = Math.max(r2, (tri[o]! - c[0]!) ** 2 + (tri[o + 1]! - c[1]!) ** 2 + (tri[o + 2]! - c[2]!) ** 2);
    }
  }
  return [nx, ny, nz, c[0]!, c[1]!, c[2]!, r2];
}

/** Divide no meio pelo eixo mais longo dos centroides; desempate pelo índice, então o resultado é determinístico. */
export function construirArvore(entrada: Float64Array): Arvore {
  const n = entrada.length / 9;
  const cent = new Float64Array(3 * n);
  for (let t = 0; t < n; t++) for (let k = 0; k < 3; k++) cent[3 * t + k] = (entrada[9 * t + k]! + entrada[9 * t + 3 + k]! + entrada[9 * t + 6 + k]!) / 3;
  const ordem = Array.from({ length: n }, (_, i) => i);
  const inicio: number[] = [], fim: number[] = [], esq: number[] = [], dir: number[] = [];
  const construir = (a: number, b: number): number => {
    const no = inicio.length;
    inicio.push(a); fim.push(b); esq.push(-1); dir.push(-1);
    if (b - a > TAMANHO_FOLHA) {
      const mn = [Infinity, Infinity, Infinity], mx = [-Infinity, -Infinity, -Infinity];
      for (let i = a; i < b; i++) {
        for (let k = 0; k < 3; k++) {
          const v = cent[3 * ordem[i]! + k]!;
          mn[k] = Math.min(mn[k]!, v); mx[k] = Math.max(mx[k]!, v);
        }
      }
      const eixo = [0, 1, 2].reduce((m, k) => (mx[k]! - mn[k]! > mx[m]! - mn[m]! ? k : m), 0);
      const parte = ordem.slice(a, b).sort((i, j) => cent[3 * i + eixo]! - cent[3 * j + eixo]! || i - j);
      for (let i = a; i < b; i++) ordem[i] = parte[i - a]!;
      const meio = (a + b) >> 1;
      esq[no] = construir(a, meio);
      dir[no] = construir(meio, b);
    }
    return no;
  };
  if (n > 0) construir(0, n);
  const tri = new Float64Array(entrada.length);
  ordem.forEach((o, i) => tri.set(entrada.subarray(9 * o, 9 * o + 9), 9 * i));
  const dipolo = new Float64Array(NO * inicio.length);
  inicio.forEach((a, no) => dipolo.set(dipoloDoGrupo(tri, a, fim[no]!), NO * no));
  return { tri, inicio: Int32Array.from(inicio), fim: Int32Array.from(fim), esq: Int32Array.from(esq), dir: Int32Array.from(dir), dipolo };
}

const pilha = new Int32Array(256);

export function enrolamento(arv: Arvore, x: number, y: number, z: number): number {
  if (arv.inicio.length === 0) return 0;
  const d = arv.dipolo;
  let w = 0, topo = 0;
  pilha[topo++] = 0;
  while (topo > 0) {
    const no = pilha[--topo]!;
    const [dx, dy, dz] = [d[NO * no + 3]! - x, d[NO * no + 4]! - y, d[NO * no + 5]! - z];
    const r2 = dx * dx + dy * dy + dz * dz;
    const filho = arv.esq[no]!;
    if (filho < 0) {
      w += somaTriangulos(arv.tri, arv.inicio[no]!, arv.fim[no]!, x, y, z);
    } else if (r2 > BETA * BETA * d[NO * no + 6]!) {
      w += (d[NO * no]! * dx + d[NO * no + 1]! * dy + d[NO * no + 2]! * dz) / (QUATRO_PI * r2 * Math.sqrt(r2));
    } else {
      pilha[topo++] = arv.dir[no]!;
      pilha[topo++] = filho;
    }
  }
  return w;
}
