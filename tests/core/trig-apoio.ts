// claude---(trig)
// Apoio dos testes do módulo src/core/trig: distância em ulp, amostradores com semente fixa e o erro máximo de uma
// função contra uma referência numa faixa.
import { criarPrng, proximo } from '../../src/core/prng.ts';
import type { Prng } from '../../src/core/prng.ts';

const f64 = new Float64Array(1);
const i64 = new BigInt64Array(f64.buffer);

/** posição do double na reta ordenada (−0 e +0 juntos) */
function ordem(x: number): bigint {
  f64[0] = x;
  const b = i64[0]!;
  return b < 0n ? -(b & 0x7fffffffffffffffn) : b;
}

/** quantos doubles separam a de b (NaN com NaN: 0; NaN com número: Infinity) */
export function ulps(a: number, b: number): number {
  if (a === b) return 0;
  if (a !== a || b !== b) return a !== a && b !== b ? 0 : Infinity;
  const d = ordem(a) - ordem(b);
  return Number(d < 0n ? -d : d);
}

/** padrão de bits em hex (16 dígitos) */
export function hex(x: number): string {
  f64[0] = x;
  return BigInt.asUintN(64, i64[0]!).toString(16).padStart(16, '0').toUpperCase();
}

export const N = 100_000;
export type Gerador = (p: Prng) => number;

export const uniforme = (a: number, b: number): Gerador => (p) => a + (b - a) * proximo(p);
/** |x| log-uniforme em [a, b] (a > 0), sinal aleatório se `comSinal` */
export const logUniforme = (a: number, b: number, comSinal = true): Gerador => (p) => {
  const v = Math.exp(Math.log(a) + (Math.log(b) - Math.log(a)) * proximo(p)); // no log: (b/a)^u estoura em [1e-300, 1e300]
  return comSinal && proximo(p) < 0.5 ? -v : v;
};
/** k·π/2 + ε, k inteiro em [−kMax, kMax], |ε| log-uniforme em [1e-15, 1e-3] */
export const bordaQuadrante = (kMax: number): Gerador => (p) => {
  const k = Math.floor((2 * kMax + 1) * proximo(p)) - kMax;
  return k * (Math.PI / 2) + logUniforme(1e-15, 1e-3)(p);
};

export interface Pior { ulps: number; x: number[]; obtido: number; esperado: number; amostras: number }

/** erro máximo em ulp de `f` contra `ref` em N amostras de `geradores` (um por argumento), semente fixa */
export function piorErro(f: (...a: number[]) => number, ref: (...a: number[]) => number, geradores: Gerador[], semente: number, n = N): Pior {
  const p = criarPrng(semente);
  let pior: Pior = { ulps: 0, x: [], obtido: NaN, esperado: NaN, amostras: n };
  for (let i = 0; i < n; i++) {
    const x = geradores.map((g) => g(p));
    const o = f(...x), e = ref(...x);
    const u = o === e ? 0 : ulps(o, e);
    if (u > pior.ulps) pior = { ulps: u, x, obtido: o, esperado: e, amostras: n };
  }
  return pior;
}

/** fração das amostras em que `f` e `ref` dão o mesmo bit */
export function concordancia(f: (...a: number[]) => number, ref: (...a: number[]) => number, geradores: Gerador[], semente: number, n = N): number {
  const p = criarPrng(semente);
  let iguais = 0;
  for (let i = 0; i < n; i++) {
    const x = geradores.map((g) => g(p));
    if (Object.is(f(...x), ref(...x))) iguais++;
  }
  return iguais / n;
}
