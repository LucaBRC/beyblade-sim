// claude---(quina-pontas)
// Perfil de revolução da parte de baixo da ponta e ajuste de círculo na quina (fundo → parede). Unidade: mm.
import type { Vert } from './vertices.ts';

export type Par = readonly [number, number]; // [r, y]

export interface Circulo {
  readonly cr: number;
  readonly cy: number;
  readonly R: number;
  readonly rms: number; // resíduo (distância ao círculo), mm
  readonly n: number;
}

/** Envoltória inferior: para cada raio (agrupado em `passo`), o menor y entre os vértices com y ≤ janelaY. Ordenada por r. */
export function perfilInferior(v: readonly Vert[], janelaY: number, passo = 0.002): Par[] {
  const g = new Map<number, Par>();
  for (const p of v) {
    if (p.y > janelaY) continue;
    const k = Math.round(p.r / passo);
    const e = g.get(k);
    if (!e || p.y < e[1]) g.set(k, [p.r, p.y]);
  }
  return [...g.values()].sort((a, b) => a[0] - b[0]);
}

/** Resolve o sistema 3×3 por eliminação de Gauss com pivô parcial. */
function resolver3(a: number[][], b: number[]): number[] | null {
  const m = a.map((l, i) => [...l, b[i]!]);
  for (let c = 0; c < 3; c++) {
    let p = c;
    for (let l = c + 1; l < 3; l++) if (Math.abs(m[l]![c]!) > Math.abs(m[p]![c]!)) p = l;
    if (Math.abs(m[p]![c]!) < 1e-14) return null;
    [m[c], m[p]] = [m[p]!, m[c]!];
    for (let l = c + 1; l < 3; l++) {
      const f = m[l]![c]! / m[c]![c]!;
      for (let k = c; k < 4; k++) m[l]![k]! -= f * m[c]![k]!;
    }
  }
  const x = [0, 0, 0];
  for (let c = 2; c >= 0; c--) x[c] = (m[c]![3]! - [0, 1, 2].slice(c + 1).reduce((s, k) => s + m[c]![k]! * x[k]!, 0)) / m[c]![c]!;
  return x;
}

/** Círculo por mínimos quadrados algébricos (Kåsa) sobre pontos (r, y). Precisa de ≥ 3 pontos não colineares. */
export function ajustarCirculo(pts: readonly Par[]): Circulo | null {
  const n = pts.length;
  if (n < 3) return null;
  const mr = pts.reduce((s, p) => s + p[0], 0) / n, my = pts.reduce((s, p) => s + p[1], 0) / n;
  let srr = 0, sry = 0, syy = 0, sr = 0, sy = 0, sz = 0, srz = 0, syz = 0;
  for (const [r0, y0] of pts) {
    const r = r0 - mr, y = y0 - my, z = r * r + y * y;
    srr += r * r; sry += r * y; syy += y * y; sr += r; sy += y; sz += z; srz += r * z; syz += y * z;
  }
  // z + D·r + E·y + F = 0
  const s = resolver3([[srr, sry, sr], [sry, syy, sy], [sr, sy, n]], [-srz, -syz, -sz]);
  if (!s) return null;
  const cr = -s[0]! / 2, cy = -s[1]! / 2;
  const R = Math.sqrt(cr * cr + cy * cy - s[2]!);
  let q = 0;
  for (const [r0, y0] of pts) q += (Math.hypot(r0 - mr - cr, y0 - my - cy) - R) ** 2;
  return { cr: cr + mr, cy: cy + my, R, rms: Math.sqrt(q / n), n };
}

export interface Quina {
  readonly rExt: number;
  readonly pe: Par; // pé da parede: (rExt, y mais baixo da parede)
  readonly janelas: readonly { w: number; circulo: Circulo | null; maxAresta: number }[];
  readonly flanco: number; // última aresta do perfil antes do pé da parede
  readonly parede: number; // do pé até o vértice seguinte da parede
  readonly resolvida: boolean;
  /** as duas janelas dão o mesmo círculo (R a ≤ 25%): a quina é um arco só; senão o perfil é uma curva contínua e r_q depende da janela */
  readonly concordam: boolean;
  readonly limiteSup: number; // r_q < isto (mm)
}

/**
 * Quina entre o fundo e a parede. Pontos do perfil a r ≥ rExt − w (duas janelas) até o pé da parede.
 * "Resolvida" = a janela estreita tem ≥ 5 pontos e o raio ajustado passa de 2× a maior aresta nela;
 * senão a malha não distingue quina viva de arredondada e o limite superior é a maior aresta da janela.
 */
export function quinaDoPerfil(perfilBruto: readonly Par[], v: readonly Vert[], rExt: number, janelas: readonly [number, number] = [0.35, 0.8]): Quina {
  // o agrupamento por `passo` pode trocar o ponto da parede por um do arco a < 2 µm dela: o pé é o menor y do raio externo
  let yPe = Infinity;
  for (const p of v) if (p.r >= rExt - 1e-3 && p.y < yPe) yPe = p.y;
  const pe: Par = [rExt, yPe];
  const perfil = [...perfilBruto.filter((p) => p[0] < rExt - 0.002), pe];
  const acima = v.filter((p) => p.r >= rExt - 0.02 && p.y > pe[1] + 1e-4).map((p) => Math.hypot(p.r - pe[0], p.y - pe[1]));
  const parede = acima.length ? Math.min(...acima) : Infinity;
  const jan = janelas.map((w) => {
    const pts = perfil.filter((p) => p[0] >= rExt - w);
    let maxAresta = 0;
    for (let i = 1; i < pts.length; i++) maxAresta = Math.max(maxAresta, Math.hypot(pts[i]![0] - pts[i - 1]![0], pts[i]![1] - pts[i - 1]![1]));
    return { w, circulo: ajustarCirculo(pts), maxAresta };
  });
  const a = jan[0]!;
  const ultima = perfil.length > 1 ? Math.hypot(pe[0] - perfil[perfil.length - 2]![0], pe[1] - perfil[perfil.length - 2]![1]) : Infinity;
  const resolvida = a.circulo !== null && a.circulo.n >= 5 && a.circulo.R > 2 * a.maxAresta;
  const b = jan[1]!;
  const concordam = a.circulo !== null && b.circulo !== null && Math.abs(b.circulo.R - a.circulo.R) <= 0.25 * a.circulo.R;
  return { rExt, pe, janelas: jan, flanco: ultima, parede, resolvida, concordam, limiteSup: resolvida ? a.circulo!.R : Math.max(a.maxAresta, ultima) };
}
