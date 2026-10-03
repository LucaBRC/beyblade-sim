// claude---(trig)
// Redução de faixa x → n·π/2 + (y0 + y1), |y0 + y1| ≲ π/4, de Cody–Waite com π/2 em 3 partes de 33 bits: o caso
// "medium" de __ieee754_rem_pio2. Porte de FreeBSD msun lib/msun/src/e_rem_pio2.c
// (https://github.com/freebsd/freebsd-src/blob/main/lib/msun/src/e_rem_pio2.c; fdlibm original em
// https://www.netlib.org/fdlibm/e_rem_pio2.c). Só + − × ÷, Math.abs e Math.round, para o mesmo bit em todo motor de JS.
//
// Diferenças do original, sem perder precisão:
// - vale para |x| < 1647099 (o 0x413921fb do original, ~2²⁰·π/2); acima disso, RangeError: não há Payne–Hanek
//   (__kernel_rem_pio2) porque o maior |arg| medido no sim é ~6,3 (src/tools/diag/trig-args.ts);
// - os casos rápidos de |x| ≤ 9π/4 do original foram trocados pelo caso médio (mais preciso, nunca menos);
// - a 2ª rodada roda sempre (quando o original a pula, |t| ≫ |w| e a soma compensada é exata); a 3ª roda quando
//   |y0| < |x|·2⁻⁵⁰, um subconjunto do teste de expoente do original (i > 49), em que t − w é exato (Sterbenz).
//
// ====================================================
// Copyright (C) 1993 by Sun Microsystems, Inc. All rights reserved.
//
// Developed at SunSoft, a Sun Microsystems, Inc. business.
// Permission to use, copy, modify, and distribute this
// software is freely granted, provided that this notice
// is preserved.
// ====================================================
// Optimized by Bruce D. Evans.

/** 53 bits de 2/π */
const INV_PIO2 = 6.36619772367581382433e-01; // 0x3FE45F30, 0x6DC9C883
/** os primeiros 33 bits de π/2 */
const PIO2_1 = 1.57079632673412561417e+00; // 0x3FF921FB, 0x54400000
/** π/2 − PIO2_1 */
const PIO2_1T = 6.07710050650619224932e-11; // 0x3DD0B461, 0x1A626331
/** os 33 bits seguintes de π/2 */
const PIO2_2 = 6.07710050630396597660e-11; // 0x3DD0B461, 0x1A600000
/** π/2 − (PIO2_1 + PIO2_2) */
const PIO2_2T = 2.02226624879595063154e-21; // 0x3BA3198A, 0x2E037073
/** os terceiros 33 bits de π/2 */
const PIO2_3 = 2.02226624871116645580e-21; // 0x3BA3198A, 0x2E000000
/** π/2 − (PIO2_1 + PIO2_2 + PIO2_3) */
const PIO2_3T = 8.47842766036889956997e-32; // 0x397B839A, 0x252049C1
const DOIS_M50 = 8.881784197001252e-16; // 2⁻⁵⁰

/** |x| a partir do qual a redução não vale (o 0x413921fb00000000 do original). */
export const LIMITE_REDUCAO = 1647099;

/** Constantes com o padrão de bits do comentário (conferidas em tests/core/trig-constantes.test.ts). */
export const CONSTANTES_REDUCAO = { INV_PIO2, PIO2_1, PIO2_1T, PIO2_2, PIO2_2T, PIO2_3, PIO2_3T } as const;

export interface Reduzido {
  /** o quadrante: n mod 4, em 0…3 */
  readonly q: number;
  readonly y0: number;
  /** a cauda de y0 */
  readonly y1: number;
}

/** x finito com π/4 ≲ |x| < LIMITE_REDUCAO (quem chama trata NaN, ±Inf e |x| pequeno). */
export function reduzir(x: number): Reduzido {
  const ax = Math.abs(x);
  if (!(ax < LIMITE_REDUCAO)) throw new RangeError(`trig: |x| = ${ax} fora da redução de faixa (limite ${LIMITE_REDUCAO})`);
  const fn = Math.round(x * INV_PIO2);
  let t = x - fn * PIO2_1; // exato: fn·PIO2_1 cabe em 53 bits e x está perto dele
  // 2ª rodada (118 bits): PIO2_1T = PIO2_2 + PIO2_2T
  let w = fn * PIO2_2; // exato
  let r = t - w;
  w = fn * PIO2_2T - ((t - r) - w);
  let y0 = r - w;
  if (Math.abs(y0) < ax * DOIS_M50) {
    // 3ª rodada (151 bits): cancelamento grande, t − w acima foi exato
    t = r;
    w = fn * PIO2_3;
    r = t - w;
    w = fn * PIO2_3T - ((t - r) - w);
    y0 = r - w;
  }
  return { q: fn - 4 * Math.floor(fn / 4), y0, y1: (r - y0) - w };
}
