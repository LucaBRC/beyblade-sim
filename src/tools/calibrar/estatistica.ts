// claude---(calibrar-pontas)
// Estatística das medidas solo: mediana, quantil e quantas sementes bastam para a mediana ficar estável.
// O sim solo é caótico (1 ulp no raioGiro troca o fim de uma semente), então a calibração mede a MEDIANA de
// várias sementes, não a média de 3. Reamostragem com o PRNG do núcleo: o mesmo resultado em toda máquina.

import { criarPrng, proximo } from '../../core/prng.ts';

/** Quantil q ∈ [0, 1] por interpolação linear entre os ordenados (q = 0,5 é a mediana). */
export function quantil(xs: readonly number[], q: number): number {
  if (!xs.length) throw new Error('quantil de lista vazia');
  const o = [...xs].sort((a, b) => a - b);
  const p = (o.length - 1) * q, i = Math.floor(p), f = p - i;
  return i + 1 < o.length ? o[i]! + f * (o[i + 1]! - o[i]!) : o[i]!;
}

export const mediana = (xs: readonly number[]): number => quantil(xs, 0.5);

export function media(xs: readonly number[]): number {
  return xs.reduce((a, x) => a + x, 0) / xs.length;
}

/** Desvio padrão amostral (n − 1). */
export function desvio(xs: readonly number[]): number {
  const m = media(xs);
  return xs.length < 2 ? 0 : Math.sqrt(xs.reduce((a, x) => a + (x - m) ** 2, 0) / (xs.length - 1));
}

/**
 * Chance de a mediana de n sementes cair a ±tol (fração) da mediana da amostra inteira, por reamostragem
 * com reposição (bootstrap, `rodadas` sorteios). Responde "com n sementes, quantas vezes eu acerto".
 */
export function chanceMedianaEstavel(xs: readonly number[], n: number, tol = 0.1, rodadas = 2000, semente = 1): number {
  const alvo = mediana(xs), prng = criarPrng(semente);
  let dentro = 0;
  const amostra = new Array<number>(n);
  for (let r = 0; r < rodadas; r++) {
    for (let i = 0; i < n; i++) amostra[i] = xs[Math.floor(proximo(prng) * xs.length)]!;
    if (Math.abs(mediana(amostra) - alvo) <= tol * alvo) dentro++;
  }
  return dentro / rodadas;
}

/** O menor n em `candidatos` com chance ≥ `confianca`; null se nenhum chega lá. */
export function sementesPara(xs: readonly number[], candidatos: readonly number[], tol = 0.1, confianca = 0.9): number | null {
  for (const n of candidatos) if (chanceMedianaEstavel(xs, n, tol) >= confianca) return n;
  return null;
}

// claude---(calibrador-centro)
export interface IntervaloMediana { readonly baixo: number; readonly alto: number; readonly n: number }

/**
 * Intervalo de confiança da mediana (padrão 95%) por bootstrap percentil: `rodadas` reamostras com reposição, PRNG
 * semeado (mesmo resultado em toda máquina; nada de Math.random). Com menos de 2 valores não há o que reamostrar: null.
 */
export function icMediana(xs: readonly number[], nivel = 0.95, rodadas = 2000, semente = 1): IntervaloMediana | null {
  if (xs.length < 2) return null;
  const prng = criarPrng(semente), medianas: number[] = [], amostra = new Array<number>(xs.length);
  for (let r = 0; r < rodadas; r++) {
    for (let i = 0; i < xs.length; i++) amostra[i] = xs[Math.floor(proximo(prng) * xs.length)]!;
    medianas.push(mediana(amostra));
  }
  return { baixo: quantil(medianas, (1 - nivel) / 2), alto: quantil(medianas, 1 - (1 - nivel) / 2), n: xs.length };
}
