// claude---(trig)
// Os kernels de seno, cosseno e tangente em ~[−π/4, π/4], com a cauda y do argumento reduzido. Portes de FreeBSD msun
// lib/msun/src/k_sin.c, k_cos.c e k_tan.c (https://github.com/freebsd/freebsd-src/tree/main/lib/msun/src; fdlibm
// original em https://www.netlib.org/fdlibm/). Os coeficientes são os do msun, bit a bit (o hex vai no comentário e é
// conferido em tests/core/trig-constantes.test.ts). Única troca: o SET_LOW_WORD(z,0) do k_tan.c virou a parte alta de
// Veltkamp (parte-alta.ts), com a mesma largura de 21 bits.
//
// k_sin.c e k_cos.c:
// ====================================================
// Copyright (C) 1993 by Sun Microsystems, Inc. All rights reserved.
//
// Developed at SunSoft, a Sun Microsystems, Inc. business.
// Permission to use, copy, modify, and distribute this
// software is freely granted, provided that this notice
// is preserved.
// ====================================================
//
// k_tan.c:
// ====================================================
// Copyright 2004 Sun Microsystems, Inc.  All Rights Reserved.
//
// Permission to use, copy, modify, and distribute this
// software is freely granted, provided that this notice
// is preserved.
// ====================================================

import { parteAlta } from './parte-alta.ts';

// k_sin.c: |sin(x)/x − (1 + S1·x² + … + S6·x¹²)| ≤ 2⁻⁵⁸ em [0, π/4]
const S1 = -1.66666666666666324348e-01; // 0xBFC55555, 0x55555549
const S2 = 8.33333333332248946124e-03; // 0x3F811111, 0x1110F8A6
const S3 = -1.98412698298579493134e-04; // 0xBF2A01A0, 0x19C161D5
const S4 = 2.75573137070700676789e-06; // 0x3EC71DE3, 0x57B1FE7D
const S5 = -2.50507602534068634195e-08; // 0xBE5AE5E6, 0x8A2B9CEB
const S6 = 1.58969099521155010221e-10; // 0x3DE5D93A, 0x5ACFD57C

// k_cos.c: |cos(x) − (1 − x²/2 + C1·x⁴ + … + C6·x¹⁴)| ≤ 2⁻⁵⁸ em [0, π/4]
const C1 = 4.16666666666666019037e-02; // 0x3FA55555, 0x5555554C
const C2 = -1.38888888888741095749e-03; // 0xBF56C16C, 0x16C15177
const C3 = 2.48015872894767294178e-05; // 0x3EFA01A0, 0x19CB1590
const C4 = -2.75573143513906633035e-07; // 0xBE927E4F, 0x809C52AD
const C5 = 2.08757232129817482790e-09; // 0x3E21EE9E, 0xBDB4B1C4
const C6 = -1.13596475577881948265e-11; // 0xBDA8FAE9, 0xBE8838D4

// k_tan.c: |tan(x)/x − (1 + T0·x² + … + T12·x²⁶)| ≤ 2⁻⁵⁹·² em [0, 0,67434]
const T = [
  3.33333333333334091986e-01, // 3FD55555, 55555563
  1.33333333333201242699e-01, // 3FC11111, 1110FE7A
  5.39682539762260521377e-02, // 3FABA1BA, 1BB341FE
  2.18694882948595424599e-02, // 3F9664F4, 8406D637
  8.86323982359930005737e-03, // 3F8226E3, E96E8493
  3.59207910759131235356e-03, // 3F6D6D22, C9560328
  1.45620945432529025516e-03, // 3F57DBC8, FEE08315
  5.88041240820264096874e-04, // 3F4344D8, F2F26501
  2.46463134818469906812e-04, // 3F3026F7, 1A8D1068
  7.81794442939557092300e-05, // 3F147E88, A03792A6
  7.14072491382608190305e-05, // 3F12B80F, 32F0A7E9
  -1.85586374855275456654e-05, // BEF375CB, DB605373
  2.59073051863633712884e-05, // 3EFB2A70, 74BF7AD4
] as const;
const PIO4 = 7.85398163397448278999e-01; // 3FE921FB, 54442D18
const PIO4LO = 3.06161699786838301793e-17; // 3C81A626, 33145C07
/** o 0x3FE59428 (|x| ≥ 0,6744) do k_tan.c */
const TAN_GRANDE = 0.6743354797363281;

export const CONSTANTES_KERNELS = { S1, S2, S3, S4, S5, S6, C1, C2, C3, C4, C5, C6, T, PIO4, PIO4LO } as const;

/** sen(x + y), |x| ≲ π/4. `temCauda` falso: y é tratado como 0 (o iy = 0 do original). Não preserva −0. */
export function kSen(x: number, y: number, temCauda: boolean): number {
  const z = x * x;
  const w = z * z;
  const r = S2 + z * (S3 + z * S4) + z * w * (S5 + z * S6);
  const v = z * x;
  if (!temCauda) return x + v * (S1 + z * r);
  return x - ((z * (0.5 * y - v * r) - y) - v * S1);
}

/** cos(x + y), |x| ≲ π/4 (a forma do FreeBSD, com o termo de correção w + ((1 − w) − x²/2)). */
export function kCos(x: number, y: number): number {
  const z = x * x;
  let w = z * z;
  const r = z * (C1 + z * (C2 + z * C3)) + w * w * (C4 + z * (C5 + z * C6));
  const hz = 0.5 * z;
  w = 1 - hz;
  return w + (((1 - w) - hz) + (z * r - x * y));
}

/** tan(x + y) se `impar` é falso, −1/tan(x + y) se verdadeiro (o iy = ±1 do original); |x| ≲ π/4, x ≠ ±0. */
export function kTan(x: number, y: number, impar: boolean): number {
  const negativo = x < 0;
  const grande = Math.abs(x) >= TAN_GRANDE;
  if (grande) {
    if (negativo) { x = -x; y = -y; }
    x = (PIO4 - x) + (PIO4LO - y);
    y = 0;
  }
  const z = x * x;
  let w = z * z;
  // x⁵·(T1 + x²·T2 + …) partido em potências ímpares e pares de x⁴
  let r = T[1] + w * (T[3] + w * (T[5] + w * (T[7] + w * (T[9] + w * T[11]))));
  let v = z * (T[2] + w * (T[4] + w * (T[6] + w * (T[8] + w * (T[10] + w * T[12])))));
  let s = z * x;
  r = y + z * (s * (r + v) + y);
  r += T[0] * s;
  w = x + r;
  if (grande) {
    v = impar ? -1 : 1;
    return (negativo ? -1 : 1) * (v - 2.0 * (x - (w * w / (w + v) - r)));
  }
  if (!impar) return w;
  // −1/(x + r) com precisão: z + v = r + x, com z de 21 bits
  const zz = parteAlta(w);
  v = r - (zz - x);
  const a = -1.0 / w;
  const t = parteAlta(a);
  s = 1.0 + t * zz;
  return t + a * (s + t * v);
}
