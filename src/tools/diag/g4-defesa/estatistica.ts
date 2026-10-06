// claude---(g4-defesa)
// Contas do resumo: intervalo de Wilson (95%), percentil e média.
export function wilson(k: number, n: number): [number, number] {
  if (n === 0) return [0, 1];
  const z = 1.96, p = k / n, d = 1 + (z * z) / n;
  const c = (p + (z * z) / (2 * n)) / d, m = (z * Math.sqrt((p * (1 - p)) / n + (z * z) / (4 * n * n))) / d;
  return [Math.max(0, c - m), Math.min(1, c + m)];
}

export function percentil(v: readonly number[], q: number): number {
  if (v.length === 0) return NaN;
  const s = [...v].sort((a, b) => a - b), i = (s.length - 1) * q, lo = Math.floor(i), hi = Math.ceil(i);
  return (s[lo] as number) + ((s[hi] as number) - (s[lo] as number)) * (i - lo);
}

export const media = (v: readonly number[]): number => (v.length ? v.reduce((a, b) => a + b, 0) / v.length : NaN);

/** "42% [28–58]" */
export function textoTaxa(k: number, n: number): string {
  const [a, b] = wilson(k, n);
  return `${((100 * k) / (n || 1)).toFixed(0)}% [${(100 * a).toFixed(0)}–${(100 * b).toFixed(0)}] (${k}/${n})`;
}

/** os intervalos de Wilson se sobrepõem? */
export const sobrepoe = (k1: number, n1: number, k2: number, n2: number): boolean => {
  const [a, b] = wilson(k1, n1), [c, d] = wilson(k2, n2);
  return a <= d && c <= b;
};
