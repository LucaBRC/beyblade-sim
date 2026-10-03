// claude---(f2b-macio)
// Atrito de Coulomb no disco (|jt| ≤ r = μ·jn·F̂) com a massa efetiva tangencial inteira, K 2×2.
// Hoje a passada faz j* componente a componente (m1 = 1/K11, m2 = 1/K22, sem K12) e grampeia j* no
// círculo de forma radial. Com K anisotrópico isso pode CRIAR energia: o ponto radial pode estar mais
// longe de j*, na métrica de K, do que o impulso anterior.
// Aqui: j* = j − K⁻¹·vt (o impulso que zera o deslizamento) e o novo j minimiza a energia cinética
// depois do impulso, ½(j − j*)ᵀK(j − j*), no disco: o princípio da dissipação máxima (Moreau 1988,
// "Unilateral contact and dry friction in finite freedom dynamics", CISM 302, §§ 7–8; a mesma
// projeção na métrica da massa aparece em Kaufman, Sueda, James & Pai 2008, "Staggered projections
// for frictional contact in multibody systems", ACM TOG 27(5):164). Fora do disco o ótimo é
// j(λ) = (K + λI)⁻¹·K·j* com |j(λ)| = r, λ ≥ 0 (KKT): a equação secular de região de confiança,
// resolvida por Newton em φ(λ) = 1/r − 1/|j(λ)| com salvaguarda de intervalo (Moré & Sorensen 1983,
// "Computing a trust region step", SIAM J. Sci. Stat. Comput. 4(3):553–572).
// Número fixo de iterações; só + − × ÷ e Math.sqrt (regra 7).

import { dot, cross } from '../core/vec3.ts';
import type { Vec3 } from '../core/vec3.ts';
import type { Corpo } from './corpo.ts';
import { inversaInercia } from './corpo.ts';

/** K tangencial (m/s por N·s) na base (t1, t2): simétrica positiva */
export interface Tangente2 {
  readonly k11: number;
  readonly k12: number;
  readonly k22: number;
}

/** iterações da equação secular (Newton com salvaguarda), fixas. Newton parte de λ = 0 e sobe monótono até
 * a raiz; em 10⁴ casos sorteados (K com condição até 10⁴, |j*|/r até ~10⁵) bastaram 8 para |j|/r − 1 < 1e-14 */
const ITERACOES = 12;
/** |k12| até isto × (K11 + K22) é arredondamento do rotate(q) (bey em pé girando dá ~1e-18), não acoplamento: vira 0 */
const RUIDO_K12 = 1e-12;

// claude---(f2b-ligar) guardas (revisão do Codex Astra): K escalada por uma potência de 2 perto do traço (exata: os bits
// do Newton não mudam), determinante relativo guardado e a saída verificável: não finita, ou com energia na métrica de
// K maior que a do grampo radial (folga de arredondamento FOLGA_ENERGIA), devolve o grampo radial.
/** determinante de K relativo a k11·k22 abaixo disto: K singular demais para inverter, vai o grampo radial */
const DET_RELATIVO = 1e-12;
/** folga relativa na comparação de energia com o grampo radial (empate de arredondamento não troca a saída) */
const FOLGA_ENERGIA = 1e-9;
const P64 = 18446744073709551616; // 2⁶⁴
const M64 = 1 / P64;

/** Potência de 2 s com x·s em [0,5; 2) (x > 0 finito; senão 1). Multiplicar por ela é exato. Laços com teto. */
function escalaPotencia2(x: number): number {
  if (!(x > 0 && x < Infinity)) return 1;
  let s = 1;
  for (let i = 0; i < 40 && x * s >= P64; i++) s *= M64;
  for (let i = 0; i < 40 && x * s < M64; i++) s *= P64;
  for (let i = 0; i < 70 && x * s >= 2; i++) s *= 0.5;
  for (let i = 0; i < 70 && x * s < 0.5; i++) s *= 2;
  return s;
}

/** ½(j − a)ᵀK(j − a) */
function energiaK(k11: number, k12: number, k22: number, a1: number, a2: number, j1: number, j2: number): number {
  const d1 = j1 - a1, d2 = j2 - a2;
  return 0.5 * (k11 * d1 * d1 + 2 * k12 * d1 * d2 + k22 * d2 * d2);
}

/** j se ele é finito e não perde em energia para o grampo g; senão g. */
function verificada(k11: number, k12: number, k22: number, a1: number, a2: number, j: [number, number], g: [number, number]): [number, number] {
  const ej = energiaK(k11, k12, k22, a1, a2, j[0], j[1]), eg = energiaK(k11, k12, k22, a1, a2, g[0], g[1]);
  return ej - eg <= FOLGA_ENERGIA * eg ? j : g; // NaN em j cai aqui no g
}

/**
 * Ponto do disco |j| ≤ r mais perto de a na métrica de K: argmin ½(j − a)ᵀK(j − a).
 * a no disco → a exato; r ≤ 0 → 0. `iteracoes` só para o teste das guardas.
 */
export function projetarDiscoK(K: Tangente2, a1: number, a2: number, r: number, iteracoes = ITERACOES): [number, number] {
  if (!(r > 0)) return [0, 0];
  const na2 = a1 * a1 + a2 * a2;
  if (na2 <= r * r) return [a1, a2];
  const fr = r / Math.sqrt(na2), radial: [number, number] = [a1 * fr, a2 * fr]; // claude---(f2b-ligar)
  const e = escalaPotencia2(K.k11 + K.k22), k11 = K.k11 * e, k12 = K.k12 * e, k22 = K.k22 * e;
  if (!(k11 * k22 - k12 * k12 > DET_RELATIVO * k11 * k22)) return radial;
  const b1 = k11 * a1 + k12 * a2, b2 = k12 * a1 + k22 * a2; // K·a
  // j(λ) = (K + λI)⁻¹·b; |j| cai de |a| (λ = 0) a 0; |j(λ)| ≤ |b|/λ, então |b|/r já fica dentro
  let lo = 0, hi = Math.sqrt(b1 * b1 + b2 * b2) / r;
  let lam = 0, j1 = a1, j2 = a2;
  for (let i = 0; i < iteracoes; i++) {
    const d11 = k11 + lam, d22 = k22 + lam, det = d11 * d22 - k12 * k12;
    j1 = (d22 * b1 - k12 * b2) / det;
    j2 = (d11 * b2 - k12 * b1) / det;
    const q = j1 * j1 + j2 * j2, nj = Math.sqrt(q);
    if (nj > r) lo = lam;
    else hi = lam;
    // φ' = −jᵀ(K + λI)⁻¹j / |j|³; passo de Newton λ ← λ − φ/φ' (passo não finito ou fora do intervalo: bisseção)
    const y1 = (d22 * j1 - k12 * j2) / det, y2 = (d11 * j2 - k12 * j1) / det;
    const s = j1 * y1 + j2 * y2;
    let novo = lam + ((1 / r - 1 / nj) * q * nj) / s;
    if (!(novo >= lo && novo <= hi)) novo = 0.5 * (lo + hi);
    lam = novo;
  }
  // a última avaliação foi num λ do intervalo; volta exatamente para o círculo
  const d11 = k11 + lam, d22 = k22 + lam, det = d11 * d22 - k12 * k12;
  j1 = (d22 * b1 - k12 * b2) / det;
  j2 = (d11 * b2 - k12 * b1) / det;
  const q = j1 * j1 + j2 * j2;
  if (!(q > 0 && q < Infinity)) return radial; // claude---(f2b-ligar)
  const f = r / Math.sqrt(q);
  return verificada(k11, k12, k22, a1, a2, [j1 * f, j2 * f], radial);
}

/**
 * Novo impulso tangente acumulado de uma passada. m1 = 1/K11 e m2 = 1/K22 são as massas que a passada
 * já tem; k12 = t1·K·t2 é o termo novo. Com k12 = 0 (ou só ruído de arredondamento) o j* é o de hoje,
 * bit a bit; com k12 = 0 e m1 = m2 (isotrópico) o grampo também é o de hoje, bit a bit.
 */
export function atritoDisco(
  j1: number, j2: number, vt1: number, vt2: number, m1: number, m2: number, k12: number, r: number,
): [number, number] {
  if (k12 !== 0 && Math.abs(k12) <= RUIDO_K12 * (1 / m1 + 1 / m2)) k12 = 0;
  // claude---(f2b-ligar) o grampo radial de antes (j* por componente): a saída verificável das guardas
  let g1 = j1 - m1 * vt1, g2 = j2 - m2 * vt2;
  const modulo = Math.sqrt(g1 * g1 + g2 * g2);
  if (modulo > r) {
    g1 *= r / modulo;
    g2 *= r / modulo;
  }
  if (k12 === 0 && m1 === m2) return [g1, g2];
  const k11 = 1 / m1, k22 = 1 / m2;
  let a1: number, a2: number;
  if (k12 === 0) {
    a1 = j1 - m1 * vt1;
    a2 = j2 - m2 * vt2;
  } else {
    const det = k11 * k22 - k12 * k12;
    if (!(det > DET_RELATIVO * k11 * k22)) return [g1, g2]; // claude---(f2b-ligar) K singular: o grampo
    a1 = j1 - (k22 * vt1 - k12 * vt2) / det;
    a2 = j2 - (k11 * vt2 - k12 * vt1) / det;
  }
  const j = projetarDiscoK({ k11, k12, k22 }, a1, a2, r);
  if (!(j[0] - j[0] === 0 && j[1] - j[1] === 0)) return [g1, g2]; // claude---(f2b-ligar) não finito
  const e = escalaPotencia2(k11 + k22);
  return verificada(k11 * e, k12 * e, k22 * e, a1, a2, j, [g1, g2]);
}

/** Efeito de um impulso unitário em d na velocidade relativa do ponto (lado de um corpo). */
function lado(c: Corpo, r: Vec3, e: Vec3, d: Vec3): number {
  return dot(e, d) / c.spec.massa + dot(e, cross(inversaInercia(c, cross(r, d)), r));
}

/** K tangencial do contato na base (t1, t2): Kij = ti·(Δv relativa por impulso unitário em tj). b = null: chão. */
export function acoplamentoTangente(a: Corpo, b: Corpo | null, rA: Vec3, rB: Vec3, t1: Vec3, t2: Vec3): Tangente2 {
  const k = (e: Vec3, d: Vec3) => lado(a, rA, e, d) + (b ? lado(b, rB, e, d) : 0);
  return { k11: k(t1, t1), k12: k(t1, t2), k22: k(t2, t2) };
}

// claude---(f2b-ligar) só o k12, para o preparar (o k11 e o k22 a passada já tem: 1/m1 e 1/m2). Bit a bit o k12 de acoplamentoTangente.
export const acoplamentoK12 = (a: Corpo, b: Corpo | null, rA: Vec3, rB: Vec3, t1: Vec3, t2: Vec3): number =>
  lado(a, rA, t1, t2) + (b ? lado(b, rB, t1, t2) : 0);
