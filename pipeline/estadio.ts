// claude---(pipeline-estadio)
// Mapa de altura do estádio: rasteriza triângulos numa grade, desfoca e codifica em Uint16.

export interface Grade {
  /** amostras por lado */
  readonly n: number;
  /** espaçamento, mm */
  readonly passo: number;
  /** x e z da amostra (0, 0), mm */
  readonly origem: number;
}

const TOL = 1e-9;

/** Maior y entre os triângulos que cobrem cada amostra (ix, iz); sem cobertura = 0. Índice iz·n + ix. */
export function rasterizarAlturas(malhas: Float64Array[], grade: Grade): Float64Array {
  const { n, passo, origem } = grade;
  const alt = new Float64Array(n * n).fill(-Infinity);
  const faixa = (a: number, b: number, c: number): [number, number] => [
    Math.max(0, Math.ceil((Math.min(a, b, c) - origem) / passo - TOL)),
    Math.min(n - 1, Math.floor((Math.max(a, b, c) - origem) / passo + TOL)),
  ];
  for (const tri of malhas) {
    for (let t = 0; t < tri.length; t += 9) {
      const x0 = tri[t]!, y0 = tri[t + 1]!, z0 = tri[t + 2]!;
      const x1 = tri[t + 3]!, y1 = tri[t + 4]!, z1 = tri[t + 5]!;
      const x2 = tri[t + 6]!, y2 = tri[t + 7]!, z2 = tri[t + 8]!;
      const den = (z1 - z2) * (x0 - x2) + (x2 - x1) * (z0 - z2);
      if (Math.abs(den) < 1e-12) continue; // vertical na projeção xz
      const [ixA, ixB] = faixa(x0, x1, x2);
      const [izA, izB] = faixa(z0, z1, z2);
      for (let iz = izA; iz <= izB; iz++) {
        const z = origem + iz * passo;
        for (let ix = ixA; ix <= ixB; ix++) {
          const x = origem + ix * passo;
          const l0 = ((z1 - z2) * (x - x2) + (x2 - x1) * (z - z2)) / den;
          const l1 = ((z2 - z0) * (x - x2) + (x0 - x2) * (z - z2)) / den;
          const l2 = 1 - l0 - l1;
          if (l0 < -TOL || l1 < -TOL || l2 < -TOL) continue;
          const y = l0 * y0 + l1 * y1 + l2 * y2;
          if (y > alt[iz * n + ix]!) alt[iz * n + ix] = y;
        }
      }
    }
  }
  return alt.map((v) => (v === -Infinity ? 0 : v));
}

/** Passa 1D do filtro, ao longo de x (passo 1) ou z (passo n); borda replicada. */
function passada(src: Float64Array, n: number, nucleo: number[], porLinha: boolean): Float64Array {
  const r = (nucleo.length - 1) / 2;
  const out = new Float64Array(n * n);
  for (let a = 0; a < n; a++) {
    for (let b = 0; b < n; b++) {
      let s = 0;
      for (let k = -r; k <= r; k++) {
        const c = Math.min(n - 1, Math.max(0, b + k));
        s += nucleo[k + r]! * src[porLinha ? a * n + c : c * n + a]!;
      }
      out[porLinha ? a * n + b : b * n + a] = s;
    }
  }
  return out;
}

/** Gaussiano separável de raio 3σ (σ em células). Sempre devolve uma cópia. */
export function desfocar(alturas: Float64Array, n: number, sigmaCelulas: number): Float64Array {
  if (!(sigmaCelulas > 0)) return Float64Array.from(alturas);
  const r = Math.ceil(3 * sigmaCelulas);
  const pesos = Array.from({ length: 2 * r + 1 }, (_, i) => Math.exp(-((i - r) ** 2) / (2 * sigmaCelulas ** 2)));
  const soma = pesos.reduce((s, p) => s + p, 0);
  const nucleo = pesos.map((p) => p / soma);
  return passada(passada(alturas, n, nucleo, true), n, nucleo, false);
}

/** round(h / unidade) em Uint16 little-endian, em base64. */
export function codificarUint16(alturas: Float64Array, unidade: number): string {
  const bytes = new Uint8Array(alturas.length * 2);
  const dv = new DataView(bytes.buffer);
  alturas.forEach((h, i) => {
    const u = Math.round(h / unidade);
    if (!(u >= 0 && u <= 65535)) throw new Error(`altura ${h} (índice ${i}) fora do intervalo do Uint16 com unidade ${unidade}`);
    dv.setUint16(2 * i, u, true);
  });
  return Buffer.from(bytes).toString('base64');
}
