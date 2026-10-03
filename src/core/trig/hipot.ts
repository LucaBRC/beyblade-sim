// claude---(trig)
// hypot de 2 e 3 argumentos, só com + − × ÷, Math.abs e Math.sqrt. Escala por potências de 2 exatas para não estourar
// nem perder bits por underflow (como FreeBSD msun lib/msun/src/e_hypot.c,
// https://github.com/freebsd/freebsd-src/blob/main/lib/msun/src/e_hypot.c: 2⁻⁶⁰⁰ acima de 2⁵⁰⁰, 2⁶⁰⁰ abaixo de
// 2⁻⁵⁰⁰, e a + b quando a/b > 2⁶⁰). A soma dos quadrados vai em double-double (produto exato de Dekker, soma de
// Fast2Sum, ordenada do maior para o menor) e a raiz ganha uma correção de Newton com o resíduo exato
// (h' = h + (S − h²)/(2h)), em vez do corte de bits do e_hypot.c. Erro medido em tests/core/trig-hipot.test.ts.
//
// e_hypot.c:
// ====================================================
// Copyright (C) 1993 by Sun Microsystems, Inc. All rights reserved.
//
// Developed at SunSoft, a Sun Microsystems, Inc. business.
// Permission to use, copy, modify, and distribute this
// software is freely granted, provided that this notice
// is preserved.
// ====================================================

const DIVISOR = 134217729; // 2²⁷ + 1: split de Dekker em duas metades de 26 bits
const DOIS_500 = 3.273390607896142e+150;
const DOIS_M500 = 3.054936363499605e-151;
const DOIS_600 = 4.149515568880993e+180;
const DOIS_M600 = 2.409919865102884e-181;
const DOIS_60 = 1152921504606846976;

/** o erro exato de a·a (a·a = p + erro), p já calculado */
function erroDoQuadrado(a: number, p: number): number {
  const c = a * DIVISOR;
  const alto = c - (c - a);
  const baixo = a - alto;
  return ((alto * alto - p) + 2 * alto * baixo) + baixo * baixo;
}

/** √(a² + b² + c²) para a ≥ b ≥ c ≥ 0 finitos, a > 0, já escalados (a² e os erros sem estouro nem underflow sério). */
function raiz(a: number, b: number, c: number): number {
  const pa = a * a, pb = b * b, pc = c * c;
  const s1 = pa + pb;
  const e1 = (pa - s1) + pb; // Fast2Sum (pa ≥ pb)
  const s = s1 + pc;
  const e2 = (s1 - s) + pc; // Fast2Sum (s1 ≥ pc)
  const resto = e1 + e2 + erroDoQuadrado(a, pa) + erroDoQuadrado(b, pb) + erroDoQuadrado(c, pc);
  const h = Math.sqrt(s);
  const hh = h * h;
  // S − h² = (s − hh) − erro(hh) + resto; s − hh é exato (h² está a 2⁻⁵² de s: Sterbenz)
  const residuo = ((s - hh) - erroDoQuadrado(h, hh)) + resto;
  return h + residuo / (2 * h);
}

/** escala e chama raiz; a ≥ b ≥ c ≥ 0 finitos */
function escalada(a: number, b: number, c: number): number {
  if (a === 0) return 0;
  if (a > b * DOIS_60) return a + b + c; // b e c somem no arredondamento
  if (a > DOIS_500) return raiz(a * DOIS_M600, b * DOIS_M600, c * DOIS_M600) * DOIS_600;
  if (a < DOIS_M500) return raiz(a * DOIS_600, b * DOIS_600, c * DOIS_600) * DOIS_M600;
  return raiz(a, b, c);
}

/** √(x² + y²) sem estouro; ±Inf ganha de NaN, como no Math.hypot. */
export function hypot(x: number, y: number): number {
  let a = Math.abs(x), b = Math.abs(y);
  if (a === Infinity || b === Infinity) return Infinity;
  if (a !== a || b !== b) return NaN;
  if (a < b) { const t = a; a = b; b = t; }
  return escalada(a, b, 0);
}

/** √(x² + y² + z²) sem estouro; ±Inf ganha de NaN, como no Math.hypot. */
export function hypot3(x: number, y: number, z: number): number {
  let a = Math.abs(x), b = Math.abs(y), c = Math.abs(z);
  if (a === Infinity || b === Infinity || c === Infinity) return Infinity;
  if (a !== a || b !== b || c !== c) return NaN;
  let t: number;
  if (a < b) { t = a; a = b; b = t; }
  if (b < c) { t = b; b = c; c = t; }
  if (a < b) { t = a; a = b; b = t; }
  return escalada(a, b, c);
}
