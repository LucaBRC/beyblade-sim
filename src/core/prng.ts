// claude---(nucleo-prng)
// PRNG com semente (mulberry32). O estado é um número só, para caber no replay e no hash.

export interface Prng {
  estado: number;
}

export const criarPrng = (semente: number): Prng => ({ estado: semente >>> 0 });

/** Próximo número em [0, 1). Avança o estado. */
export function proximo(p: Prng): number {
  p.estado = (p.estado + 0x6d2b79f5) >>> 0;
  let t = p.estado;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
