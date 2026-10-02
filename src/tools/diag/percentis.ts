// claude---(vfx)
// Percentil por posto mais próximo (nearest-rank): o valor é sempre uma amostra medida, nunca interpolada.
// p em (0, 100]; p = 100 devolve o máximo. Vetor vazio: NaN.

export function percentil(ordenado: readonly number[], p: number): number {
  if (!(p > 0 && p <= 100)) throw new Error(`percentil ${p}: precisa estar em (0, 100]`);
  if (ordenado.length === 0) return NaN;
  const posto = Math.ceil((p / 100) * ordenado.length);
  return ordenado[Math.min(ordenado.length, Math.max(1, posto)) - 1] as number;
}

export interface Resumo { readonly n: number; readonly min: number; readonly max: number; readonly p: Readonly<Record<string, number>> }

export const PERCENTIS = [50, 85, 97, 99.5] as const;

/** Ordena uma cópia e resume nos percentis dos níveis de impacto. */
export function resumir(amostras: readonly number[], percentis: readonly number[] = PERCENTIS): Resumo {
  const o = [...amostras].sort((x, y) => x - y);
  const p: Record<string, number> = {};
  for (const q of percentis) p[`p${q}`] = percentil(o, q);
  return { n: o.length, min: o[0] ?? NaN, max: o[o.length - 1] ?? NaN, p };
}
