// claude---(trig)
// Vazão do módulo próprio contra o Math: ns por chamada, só relatado (sem assert de tempo: a máquina muda de carga).
// Pequeno de propósito (entra no npm test de todo mundo): 2e5 chamadas por função, entradas nas faixas do sim.
import { describe, it, expect } from 'vitest';
import { sen, cos, senCos, tan, atan, atan2, asen, acos, hypot, hypot3 } from '../../src/core/trig/index.ts';
import { criarPrng, proximo } from '../../src/core/prng.ts';

const N = 200_000;
const p = criarPrng(42);
const X = Float64Array.from({ length: N }, () => -3.7 + 7.4 * proximo(p)); // caminho quente: |arg| ≤ 3,66
const Y = Float64Array.from({ length: N }, () => -0.05 + 0.1 * proximo(p));
const U = Float64Array.from({ length: N }, () => 0.48 + 0.52 * proximo(p) * 0.999999); // acos de mundo.ts:192

function ns(f: (i: number) => number): { ns: number; soma: number } {
  let soma = 0;
  for (let i = 0; i < 20_000; i++) soma += f(i); // aquecimento
  const t0 = performance.now();
  for (let i = 0; i < N; i++) soma += f(i);
  return { ns: ((performance.now() - t0) * 1e6) / N, soma };
}

const PARES: [string, (i: number) => number, (i: number) => number][] = [
  ['sen', (i) => sen(X[i]!), (i) => Math.sin(X[i]!)],
  ['cos', (i) => cos(X[i]!), (i) => Math.cos(X[i]!)],
  ['senCos', (i) => { const r = senCos(X[i]!); return r.sen + r.cos; }, (i) => Math.sin(X[i]!) + Math.cos(X[i]!)],
  ['tan', (i) => tan(X[i]! * 0.4), (i) => Math.tan(X[i]! * 0.4)],
  ['atan', (i) => atan(X[i]!), (i) => Math.atan(X[i]!)],
  ['atan2', (i) => atan2(Y[i]!, X[i]!), (i) => Math.atan2(Y[i]!, X[i]!)],
  ['asen', (i) => asen(U[i]!), (i) => Math.asin(U[i]!)],
  ['acos', (i) => acos(U[i]!), (i) => Math.acos(U[i]!)],
  ['hypot', (i) => hypot(X[i]!, Y[i]!), (i) => Math.hypot(X[i]!, Y[i]!)],
  ['hypot3', (i) => hypot3(X[i]!, Y[i]!, U[i]!), (i) => Math.hypot(X[i]!, Y[i]!, U[i]!)],
];

describe('vazão (só relatada)', () => {
  it('ns por chamada: módulo × Math', () => {
    const linhas = PARES.map(([nome, nosso, math]) => {
      const a = ns(nosso), b = ns(math);
      expect(Number.isFinite(a.soma) && Number.isFinite(b.soma)).toBe(true);
      return `${nome.padEnd(7)} ${a.ns.toFixed(1).padStart(6)} ns × Math ${b.ns.toFixed(1).padStart(6)} ns`;
    });
    console.log(`[trig-vazao] ${N} chamadas por função\n${linhas.join('\n')}`);
  });
});
