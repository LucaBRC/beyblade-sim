// claude---(trig)
// sen, cos, senCos e tan de precisão completa (o msun declara erro < 1 ulp), só com + − × ÷ e Math.abs/round/floor:
// o mesmo bit no Node e no navegador. Portes de FreeBSD msun lib/msun/src/s_sin.c, s_cos.c e s_tan.c
// (https://github.com/freebsd/freebsd-src/tree/main/lib/msun/src; fdlibm original em https://www.netlib.org/fdlibm/).
// Os limiares de high word do original viraram literais exatos: `ix <= 0x3fe921fb` é |x| < 0x3fe921fc00000000.
// NaN e ±Inf dão NaN; |x| finito ≥ LIMITE_REDUCAO (1647099) lança RangeError (ver reducao.ts).
//
// ====================================================
// Copyright (C) 1993 by Sun Microsystems, Inc. All rights reserved.
//
// Developed at SunPro, a Sun Microsystems, Inc. business.
// Permission to use, copy, modify, and distribute this
// software is freely granted, provided that this notice
// is preserved.
// ====================================================

import { kCos, kSen, kTan } from './kernels.ts';
import { reduzir } from './reducao.ts';

/** |x| abaixo disto não precisa de redução (o `ix <= 0x3fe921fb` do original: 0x3fe921fc00000000) */
const LIM_PIO4 = 0.7853984832763672;
/** sin(x) = x abaixo disto (0x3e500000: 2⁻²⁶) */
const SEN_MINUSCULO = 1.4901161193847656e-8;
/** cos(x) = 1 abaixo disto (0x3e46a09e: ~2⁻²⁷·√2) */
const COS_MINUSCULO = 1.0536709282860102e-8;
/** tan(x) = x abaixo disto (0x3e400000: 2⁻²⁷) */
const TAN_MINUSCULO = 7.450580596923828e-9;

export function sen(x: number): number {
  const ax = Math.abs(x);
  if (ax < LIM_PIO4) return ax < SEN_MINUSCULO ? x : kSen(x, 0, false);
  if (!(ax < Infinity)) return x - x; // NaN ou ±Inf
  const { q, y0, y1 } = reduzir(x);
  if (q === 0) return kSen(y0, y1, true);
  if (q === 1) return kCos(y0, y1);
  if (q === 2) return -kSen(y0, y1, true);
  return -kCos(y0, y1);
}

export function cos(x: number): number {
  const ax = Math.abs(x);
  if (ax < LIM_PIO4) return ax < COS_MINUSCULO ? 1 : kCos(x, 0);
  if (!(ax < Infinity)) return x - x;
  const { q, y0, y1 } = reduzir(x);
  if (q === 0) return kCos(y0, y1);
  if (q === 1) return -kSen(y0, y1, true);
  if (q === 2) return -kCos(y0, y1);
  return kSen(y0, y1, true);
}

export interface SenCos { readonly sen: number; readonly cos: number }

/** sen(x) e cos(x) com uma redução só; bit a bit iguais a sen(x) e cos(x). */
export function senCos(x: number): SenCos {
  const ax = Math.abs(x);
  if (ax < LIM_PIO4) {
    return { sen: ax < SEN_MINUSCULO ? x : kSen(x, 0, false), cos: ax < COS_MINUSCULO ? 1 : kCos(x, 0) };
  }
  if (!(ax < Infinity)) return { sen: x - x, cos: x - x };
  const { q, y0, y1 } = reduzir(x);
  const s = kSen(y0, y1, true), c = kCos(y0, y1);
  if (q === 0) return { sen: s, cos: c };
  if (q === 1) return { sen: c, cos: -s };
  if (q === 2) return { sen: -s, cos: -c };
  return { sen: -c, cos: s };
}

export function tan(x: number): number {
  const ax = Math.abs(x);
  if (ax < LIM_PIO4) return ax < TAN_MINUSCULO ? x : kTan(x, 0, false);
  if (!(ax < Infinity)) return x - x;
  const { q, y0, y1 } = reduzir(x);
  return kTan(y0, y1, q === 1 || q === 3);
}
