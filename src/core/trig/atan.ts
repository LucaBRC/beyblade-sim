// claude---(trig)
// atan e atan2 de precisão completa, só com + − × ÷ e Math.abs. Portes de FreeBSD msun lib/msun/src/s_atan.c e
// e_atan2.c (https://github.com/freebsd/freebsd-src/tree/main/lib/msun/src; fdlibm original em
// https://www.netlib.org/fdlibm/). Os limiares de high word viraram literais exatos (0x3fdc0000 → 0,4375 etc.); o
// sinal de ±0 sai de 1/x < 0; o teste de expoente k = (iy − ix) >> 20 do atan2 virou |y| > |x|·2⁶⁰ e
// |y| < |x|·2⁻⁶⁰ (mesmo resultado arredondado: nessas faixas atan(|y/x|) já é π/2 ou 0 no último bit).
//
// s_atan.c:
// ====================================================
// Copyright (C) 1993 by Sun Microsystems, Inc. All rights reserved.
//
// Developed at SunPro, a Sun Microsystems, Inc. business.
// Permission to use, copy, modify, and distribute this
// software is freely granted, provided that this notice
// is preserved.
// ====================================================
//
// e_atan2.c:
// ====================================================
// Copyright (C) 1993 by Sun Microsystems, Inc. All rights reserved.
//
// Developed at SunSoft, a Sun Microsystems, Inc. business.
// Permission to use, copy, modify, and distribute this
// software is freely granted, provided that this notice
// is preserved.
// ====================================================

const ATANHI = [
  4.63647609000806093515e-01, // atan(0.5)hi 0x3FDDAC67, 0x0561BB4F
  7.85398163397448278999e-01, // atan(1.0)hi 0x3FE921FB, 0x54442D18
  9.82793723247329054082e-01, // atan(1.5)hi 0x3FEF730B, 0xD281F69B
  1.57079632679489655800e+00, // atan(inf)hi 0x3FF921FB, 0x54442D18
] as const;
const ATANLO = [
  2.26987774529616870924e-17, // atan(0.5)lo 0x3C7A2B7F, 0x222F65E2
  3.06161699786838301793e-17, // atan(1.0)lo 0x3C81A626, 0x33145C07
  1.39033110312309984516e-17, // atan(1.5)lo 0x3C700788, 0x7AF0CBBD
  6.12323399573676603587e-17, // atan(inf)lo 0x3C91A626, 0x33145C07
] as const;
const AT = [
  3.33333333333329318027e-01, // 0x3FD55555, 0x5555550D
  -1.99999999998764832476e-01, // 0xBFC99999, 0x9998EBC4
  1.42857142725034663711e-01, // 0x3FC24924, 0x920083FF
  -1.11111104054623557880e-01, // 0xBFBC71C6, 0xFE231671
  9.09088713343650656196e-02, // 0x3FB745CD, 0xC54C206E
  -7.69187620504482999495e-02, // 0xBFB3B0F2, 0xAF749A6D
  6.66107313738753120669e-02, // 0x3FB10D66, 0xA0D03D51
  -5.83357013379057348645e-02, // 0xBFADDE2D, 0x52DEFD9A
  4.97687799461593236017e-02, // 0x3FA97B4B, 0x24760DEB
  -3.65315727442169155270e-02, // 0xBFA2B444, 0x2C6A6C2F
  1.62858201153657823623e-02, // 0x3F90AD3A, 0xE322DA11
] as const;
const PI_O_4 = 7.8539816339744827900e-01; // 0x3FE921FB, 0x54442D18
const PI_O_2 = 1.5707963267948965580e+00; // 0x3FF921FB, 0x54442D18
const PI = 3.1415926535897931160e+00; // 0x400921FB, 0x54442D18
const PI_LO = 1.2246467991473531772e-16; // 0x3CA1A626, 0x33145C07
const DOIS_66 = 73786976294838210000; // 0x44100000: 2⁶⁶
const DOIS_M27 = 7.450580596923828e-9; // 0x3e400000: 2⁻²⁷
const DOIS_60 = 1152921504606846976; // 2⁶⁰
const DOIS_M60 = 8.673617379884035e-19; // 2⁻⁶⁰

export const CONSTANTES_ATAN = { ATANHI, ATANLO, AT, PI_O_4, PI_O_2, PI, PI_LO } as const;

export function atan(x: number): number {
  if (x !== x) return x + x; // NaN
  const negativo = x < 0;
  const ax = Math.abs(x);
  if (ax >= DOIS_66) return negativo ? -ATANHI[3] - ATANLO[3] : ATANHI[3] + ATANLO[3];
  let id: number;
  if (ax < 0.4375) {
    if (ax < DOIS_M27) return x;
    id = -1;
  } else {
    x = ax;
    if (ax < 1.1875) {
      if (ax < 0.6875) { id = 0; x = (2.0 * x - 1) / (2.0 + x); } // 7/16 ≤ |x| < 11/16
      else { id = 1; x = (x - 1) / (x + 1); } // 11/16 ≤ |x| < 19/16
    } else if (ax < 2.4375) { id = 2; x = (x - 1.5) / (1 + 1.5 * x); } // 19/16 ≤ |x| < 39/16
    else { id = 3; x = -1.0 / x; } // 39/16 ≤ |x| < 2⁶⁶
  }
  let z = x * x;
  const w = z * z;
  // a soma de AT[i]·z^(i+1) partida em polinômios ímpar e par
  const s1 = z * (AT[0] + w * (AT[2] + w * (AT[4] + w * (AT[6] + w * (AT[8] + w * AT[10])))));
  const s2 = w * (AT[1] + w * (AT[3] + w * (AT[5] + w * (AT[7] + w * AT[9]))));
  if (id < 0) return x - x * (s1 + s2);
  z = (ATANHI[id] as number) - ((x * (s1 + s2) - (ATANLO[id] as number)) - x);
  return negativo ? -z : z;
}

/** sinal de x, contando −0 como negativo */
const negativoOuMenosZero = (x: number): boolean => x < 0 || (x === 0 && 1 / x < 0);

/** atan2(y, x) em [−π, π], com os casos de ±0 e ±Inf de e_atan2.c (os mesmos do Math.atan2). */
export function atan2(y: number, x: number): number {
  if (x !== x || y !== y) return x + y; // NaN
  if (x === 1) return atan(y);
  const sy = negativoOuMenosZero(y), sx = negativoOuMenosZero(x);
  let m = (sy ? 1 : 0) + (sx ? 2 : 0); // 2·sinal(x) + sinal(y)
  if (y === 0) {
    if (m === 0 || m === 1) return y; // atan(±0, +qualquer) = ±0
    return m === 2 ? PI : -PI; // atan(+0, −qualquer) = π; atan(−0, −qualquer) = −π
  }
  if (x === 0) return sy ? -PI_O_2 : PI_O_2;
  const ax = Math.abs(x), ay = Math.abs(y);
  if (ax === Infinity) {
    if (ay === Infinity) {
      if (m === 0) return PI_O_4;
      if (m === 1) return -PI_O_4;
      return m === 2 ? 3.0 * PI_O_4 : -3.0 * PI_O_4;
    }
    if (m === 0) return 0;
    if (m === 1) return -0;
    return m === 2 ? PI : -PI;
  }
  if (ay === Infinity) return sy ? -PI_O_2 : PI_O_2;
  let z: number;
  if (ay > ax * DOIS_60) { z = PI_O_2 + 0.5 * PI_LO; m = sy ? 1 : 0; } // |y/x| > 2⁶⁰
  else if (sx && ay < ax * DOIS_M60) z = 0.0; // 0 > |y|/x > −2⁻⁶⁰
  else z = atan(ay / ax); // y/x seguro
  if (m === 0) return z;
  if (m === 1) return -z;
  if (m === 2) return PI - (z - PI_LO);
  return (z - PI_LO) - PI;
}
