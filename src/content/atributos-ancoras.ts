// claude---(atributos-tipo)
// Âncoras (mediana e escala) de um bruto sobre o catálogo: o que o script `npm run arcade:ancoras` recalcula quando o dono
// quiser renormalizar. Os valores em uso ficam CONGELADOS em data/arcade.ts: um bey novo não muda os atributos dos antigos.

/** Quantil por interpolação linear entre os vizinhos (o "tipo 7" do R e do numpy); `xs` não vazio. */
export function quantil(xs: readonly number[], q: number): number {
  const o = [...xs].sort((a, b) => a - b), pos = q * (o.length - 1), i = Math.floor(pos), f = pos - i;
  return i + 1 < o.length ? o[i]! + f * (o[i + 1]! - o[i]!) : o[i]!;
}

export interface Ancora { readonly mediana: number; readonly escala: number; readonly iqr: number }

/**
 * Mediana e escala: escala = IQR/1,349 (o desvio-padrão de uma normal com esse IQR, robusto a um bey extremo); se o IQR der
 * zero (catálogo quase todo igual), meia-IQR não serve (também zero) — cai no desvio absoluto mediano × 1,4826.
 */
export function ancoraDe(xs: readonly number[]): Ancora {
  const mediana = quantil(xs, 0.5), iqr = quantil(xs, 0.75) - quantil(xs, 0.25);
  const escala = iqr > 0 ? iqr / 1.349 : quantil(xs.map((x) => Math.abs(x - mediana)), 0.5) * 1.4826;
  return { mediana, escala, iqr };
}
