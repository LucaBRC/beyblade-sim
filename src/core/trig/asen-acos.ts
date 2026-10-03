// claude---(trig)
// asen e acos de precisão completa, só com + − × ÷, Math.abs e Math.sqrt. Portes de FreeBSD msun
// lib/msun/src/e_asin.c e e_acos.c (https://github.com/freebsd/freebsd-src/tree/main/lib/msun/src; fdlibm original
// em https://www.netlib.org/fdlibm/). Perto de ±1 usam a forma z = (1 − |x|)/2, s = √z (asin(x) = π/2 − 2·asin(s)),
// sem o cancelamento de 1 − x². O SET_LOW_WORD(df, 0) virou a parte alta de Veltkamp (parte-alta.ts), mesma largura.
//
// ====================================================
// Copyright (C) 1993 by Sun Microsystems, Inc. All rights reserved.
//
// Developed at SunSoft, a Sun Microsystems, Inc. business.
// Permission to use, copy, modify, and distribute this
// software is freely granted, provided that this notice
// is preserved.
// ====================================================

import { parteAlta } from './parte-alta.ts';

const PI = 3.14159265358979311600e+00; // 0x400921FB, 0x54442D18
const PIO2_HI = 1.57079632679489655800e+00; // 0x3FF921FB, 0x54442D18
const PIO2_LO = 6.12323399573676603587e-17; // 0x3C91A626, 0x33145C07
const PIO4_HI = 7.85398163397448278999e-01; // 0x3FE921FB, 0x54442D18
// R(x²), aproximação racional de (asin(x) − x)/x³, erro de Remez < 2⁻⁵⁸·⁷⁵
const PS0 = 1.66666666666666657415e-01; // 0x3FC55555, 0x55555555
const PS1 = -3.25565818622400915405e-01; // 0xBFD4D612, 0x03EB6F7D
const PS2 = 2.01212532134862925881e-01; // 0x3FC9C155, 0x0E884455
const PS3 = -4.00555345006794114027e-02; // 0xBFA48228, 0xB5688F3B
const PS4 = 7.91534994289814532176e-04; // 0x3F49EFE0, 0x7501B288
const PS5 = 3.47933107596021167570e-05; // 0x3F023DE1, 0x0DFDF709
const QS1 = -2.40339491173441421878e+00; // 0xC0033A27, 0x1C8A2D4B
const QS2 = 2.02094576023350569471e+00; // 0x40002AE5, 0x9C598AC8
const QS3 = -6.88283971605453293030e-01; // 0xBFE6066C, 0x1B8D0159
const QS4 = 7.70381505559019352791e-02; // 0x3FB3B8C5, 0xB12E9282
/** asin(x) = x abaixo disto (0x3e500000: 2⁻²⁶) */
const ASEN_MINUSCULO = 1.4901161193847656e-8;
/** acos(x) = π/2 abaixo disto (o `ix <= 0x3c600000` do original: 0x3c60000100000000) */
const ACOS_MINUSCULO = 6.938900521352129e-18;
/** o 0x3FEF3333 do e_asin.c (|x| ≥ 0,975) */
const ASEN_PERTO_DE_1 = 0.9749999046325684;

export const CONSTANTES_ASEN_ACOS = { PI, PIO2_HI, PIO2_LO, PIO4_HI, PS0, PS1, PS2, PS3, PS4, PS5, QS1, QS2, QS3, QS4 } as const;

/** p(z)/q(z) do original: o numerador já multiplicado por z */
const numerador = (z: number): number => z * (PS0 + z * (PS1 + z * (PS2 + z * (PS3 + z * (PS4 + z * PS5)))));
const denominador = (z: number): number => 1 + z * (QS1 + z * (QS2 + z * (QS3 + z * QS4)));

export function asen(x: number): number {
  if (x !== x) return x; // NaN
  const ax = Math.abs(x);
  if (ax >= 1) return ax === 1 ? x * PIO2_HI + x * PIO2_LO : (x - x) / (x - x);
  if (ax < 0.5) {
    if (ax < ASEN_MINUSCULO) return x;
    const t = x * x;
    return x + x * (numerador(t) / denominador(t));
  }
  // 0,5 ≤ |x| < 1
  const t = (1 - ax) * 0.5;
  const p = numerador(t), q = denominador(t);
  const s = Math.sqrt(t);
  let r: number;
  if (ax >= ASEN_PERTO_DE_1) {
    r = PIO2_HI - (2.0 * (s + s * (p / q)) - PIO2_LO);
  } else {
    const w = parteAlta(s);
    const c = (t - w * w) / (s + w); // w + c = √t
    const pp = 2.0 * s * (p / q) - (PIO2_LO - 2.0 * c);
    const qq = PIO4_HI - 2.0 * w;
    r = PIO4_HI - (pp - qq);
  }
  return x > 0 ? r : -r;
}

export function acos(x: number): number {
  if (x !== x) return x; // NaN
  const ax = Math.abs(x);
  if (ax >= 1) {
    if (ax === 1) return x > 0 ? 0.0 : PI + 2.0 * PIO2_LO;
    return (x - x) / (x - x); // |x| > 1: NaN
  }
  if (ax < 0.5) {
    if (ax < ACOS_MINUSCULO) return PIO2_HI + PIO2_LO;
    const z = x * x;
    const r = numerador(z) / denominador(z);
    return PIO2_HI - (x - (PIO2_LO - x * r));
  }
  if (x < 0) { // −1 < x ≤ −0,5
    const z = (1 + x) * 0.5;
    const p = numerador(z), q = denominador(z);
    const s = Math.sqrt(z);
    const w = (p / q) * s - PIO2_LO;
    return PI - 2.0 * (s + w);
  }
  // 0,5 ≤ x < 1
  const z = (1 - x) * 0.5;
  const s = Math.sqrt(z);
  const df = parteAlta(s);
  const c = (z - df * df) / (s + df); // df + c = √z
  const r = numerador(z) / denominador(z);
  const w = r * s + c;
  return 2.0 * (df + w);
}
