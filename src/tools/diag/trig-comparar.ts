// claude---(trig)
// Compara o módulo src/core/trig com o Math, o trig-poli da arena-lab e o b2ComputeCosSin do Box2D (Tarefa 10a):
//   node src/tools/diag/trig-comparar.ts
// 1. módulo × Math: erro máximo em ulp e concordância bit a bit (1e5 amostras por faixa);
// 2. erro VERDADEIRO contra a referência exata em BigInt (trig-referencia.ts), porque o Math do V8 pode ser o próprio
//    fdlibm e favorecer o porte: módulo, Math e trig-poli (só no domínio dele) nas mesmas amostras, e quem erra menos
//    nos pontos em que módulo e trig-poli discordam;
// 3. Box2D b2ComputeCosSin (math_functions.c, porte em double com π do double: o melhor caso dele);
// 4. a identidade |sen² + cos² − 1| na forma ingênua e na exata (Dekker), módulo e Math.
import { abrirMedida } from './trig-medida.ts';
import { sen, cos, senCos, tan, atan, atan2, asen, acos, hypot, hypot3 } from '../../core/trig/index.ts';
import { cosPoli, senPoli, atan2Poli } from '../../sim/trig-poli.ts';
import { criarPrng, proximo } from '../../core/prng.ts';
import type { Prng } from '../../core/prng.ts';
import { senCosExato, atan2Exato, hypotExato, erroUlp } from './trig-referencia.ts';

await abrirMedida('trig-comparar');
type G = (p: Prng) => number;
const uni = (a: number, b: number): G => (p) => a + (b - a) * proximo(p);
const logu = (a: number, b: number): G => (p) => {
  const v = Math.exp(Math.log(a) + (Math.log(b) - Math.log(a)) * proximo(p)); return proximo(p) < 0.5 ? -v : v;
};
const borda = (k: number): G => (p) => (Math.floor((2 * k + 1) * proximo(p)) - k) * (Math.PI / 2) + logu(1e-15, 1e-3)(p);
const f64 = new Float64Array(1), i64 = new BigInt64Array(f64.buffer);
const ordem = (x: number) => { f64[0] = x; const b = i64[0]!; return b < 0n ? -(b & 0x7fffffffffffffffn) : b; };
const ulps = (a: number, b: number) => (a === b ? 0 : Number(ordem(a) > ordem(b) ? ordem(a) - ordem(b) : ordem(b) - ordem(a)));
const N = 100_000;

console.log('\n1. módulo × Math (1e5 amostras): pior ulp · concordância bit a bit');
const UM: [string, (...a: number[]) => number, (...a: number[]) => number, G[]][] = [
  ['sen |x|≤π/4', sen, Math.sin, [uni(-0.79, 0.79)]], ['sen |x|≤6,3', sen, Math.sin, [uni(-6.3, 6.3)]],
  ['sen |x|≤63', sen, Math.sin, [uni(-63, 63)]], ['sen bordas', sen, Math.sin, [borda(40)]],
  ['cos |x|≤6,3', cos, Math.cos, [uni(-6.3, 6.3)]], ['cos |x|≤63', cos, Math.cos, [uni(-63, 63)]],
  ['cos bordas', cos, Math.cos, [borda(40)]], ['tan |x|≤63', tan, Math.tan, [uni(-63, 63)]],
  ['atan log [1e-20,1e20]', atan, Math.atan, [logu(1e-20, 1e20)]],
  ['atan2 |·|≤3,2', atan2, Math.atan2, [uni(-3.2, 3.2), uni(-3.2, 3.2)]],
  ['atan2 log [1e-20,3,2]', atan2, Math.atan2, [logu(1e-20, 3.2), logu(1e-20, 3.2)]],
  ['asen |x|≤1', asen, Math.asin, [uni(-1, 1)]], ['acos |x|≤1', acos, Math.acos, [uni(-1, 1)]],
  ['acos 1−k·2⁻⁵³', acos, Math.acos, [(p) => 1 - Math.round(2 ** (40 * proximo(p))) * 2 ** -53]],
  ['hypot |·|≤2250', hypot, Math.hypot, [uni(-2250, 2250), uni(-2250, 2250)]],
  ['hypot log [1e-300,1e300]', hypot, Math.hypot, [logu(1e-300, 1e300), logu(1e-300, 1e300)]],
  ['hypot3 |·|≤205', hypot3, Math.hypot, [uni(-205, 205), uni(-205, 205), uni(-205, 205)]],
];
UM.forEach(([nome, f, ref, gs], i) => {
  const p = criarPrng(500 + i);
  let pior = 0, iguais = 0;
  for (let k = 0; k < N; k++) {
    const x = gs.map((g) => g(p)), a = f(...x), b = ref(...x);
    if (Object.is(a, b)) iguais++; else pior = Math.max(pior, ulps(a, b));
  }
  console.log(`${nome.padEnd(26)} ${String(pior).padStart(2)} ulp · ${((100 * iguais) / N).toFixed(2)}%`);
});

console.log('\n2. erro verdadeiro contra a referência exata (BigInt): |erro| máx em ulp');
type Cand = [string, (x: number[]) => number];
function verdadeiro(nome: string, gs: G[], exato: (x: number[]) => bigint, cands: Cand[], n: number, semente: number): void {
  const p = criarPrng(semente);
  const pior = cands.map(() => 0);
  let discordam = 0, ganhaModulo = 0, ganhaPoli = 0;
  for (let k = 0; k < n; k++) {
    const x = gs.map((g) => g(p)), e = exato(x);
    const err = cands.map(([, f]) => Math.abs(erroUlp(f(x), e)));
    err.forEach((v, j) => { pior[j] = Math.max(pior[j]!, v); });
    const poli = cands.findIndex(([c]) => c === 'trig-poli');
    if (poli >= 0 && cands[0]![1](x) !== cands[poli]![1](x)) {
      discordam++;
      if (err[0]! < err[poli]!) ganhaModulo++; else ganhaPoli++;
    }
  }
  const txt = cands.map(([c], j) => `${c} ${pior[j]!.toFixed(3)}`).join(' · ');
  const disc = discordam ? ` · discordam em ${discordam}: módulo mais perto em ${ganhaModulo}, trig-poli em ${ganhaPoli}` : '';
  console.log(`${nome.padEnd(30)} ${txt}${disc}`);
}
const S = (x: number[]) => senCosExato(x[0]!)[0], C = (x: number[]) => senCosExato(x[0]!)[1];
const NV = 20_000;
verdadeiro(
  'sen [−π/2, π/2]', [uni(-Math.PI / 2, Math.PI / 2)], S,
  [['módulo', (x) => sen(x[0]!)], ['Math', (x) => Math.sin(x[0]!)], ['trig-poli', (x) => senPoli(x[0]!)]], NV, 601
);
verdadeiro(
  'cos [−π/2, π/2]', [uni(-Math.PI / 2, Math.PI / 2)], C,
  [['módulo', (x) => cos(x[0]!)], ['Math', (x) => Math.cos(x[0]!)], ['trig-poli', (x) => cosPoli(x[0]!)]], NV, 602
);
verdadeiro('sen |x| ≤ 6,3', [uni(-6.3, 6.3)], S, [['módulo', (x) => sen(x[0]!)], ['Math', (x) => Math.sin(x[0]!)]], NV, 603);
verdadeiro('cos |x| ≤ 6,3', [uni(-6.3, 6.3)], C, [['módulo', (x) => cos(x[0]!)], ['Math', (x) => Math.cos(x[0]!)]], NV, 604);
verdadeiro('sen bordas |k| ≤ 40', [borda(40)], S, [['módulo', (x) => sen(x[0]!)], ['Math', (x) => Math.sin(x[0]!)]], NV, 605);
verdadeiro('cos bordas |k| ≤ 40', [borda(40)], C, [['módulo', (x) => cos(x[0]!)], ['Math', (x) => Math.cos(x[0]!)]], NV, 606);
const A2: Cand[] = [['módulo', (x) => atan2(x[0]!, x[1]!)], ['Math', (x) => Math.atan2(x[0]!, x[1]!)], ['trig-poli', (x) => atan2Poli(x[0]!, x[1]!)]];
const AE = (x: number[]) => atan2Exato(x[0]!, x[1]!);
verdadeiro('atan2 |·| ≤ 3,2', [uni(-3.2, 3.2), uni(-3.2, 3.2)], AE, A2, NV, 607);
verdadeiro('atan2 log [1e-20, 3,2]', [logu(1e-20, 3.2), logu(1e-20, 3.2)], AE, A2, NV, 608);
const HE = (x: number[]) => hypotExato(...x);
verdadeiro(
  'hypot |·| ≤ 2250', [uni(-2250, 2250), uni(-2250, 2250)], HE, [['módulo', (x) => hypot(x[0]!, x[1]!)], ['Math', (x) => Math.hypot(x[0]!, x[1]!)]], NV, 609
);
verdadeiro(
  'hypot3 |·| ≤ 205', [uni(-205, 205), uni(-205, 205), uni(-205, 205)], HE,
  [['módulo', (x) => hypot3(x[0]!, x[1]!, x[2]!)], ['Math', (x) => Math.hypot(x[0]!, x[1]!, x[2]!)]], NV, 610
);

console.log('\n3. Box2D b2ComputeCosSin (porte em double), |x| ≤ π, 1e5 amostras');
function b2CosSin(r: number): [number, number] {
  const twoPi = 2 * Math.PI, k = (r / twoPi + 6755399441055744.0) - 6755399441055744.0, x = r - k * twoPi;
  const pi = Math.PI, pi2 = pi * pi;
  let c: number;
  if (x < -0.5 * pi) { const y = x + pi, y2 = y * y; c = -(pi2 - 4 * y2) / (pi2 + y2); }
  else if (x > 0.5 * pi) { const y = x - pi, y2 = y * y; c = -(pi2 - 4 * y2) / (pi2 + y2); }
  else { const y2 = x * x; c = (pi2 - 4 * y2) / (pi2 + y2); }
  let s: number;
  if (x < 0) { const y = x + pi; s = (-16 * y * (pi - y)) / (5 * pi2 - 4 * y * (pi - y)); }
  else s = (16 * x * (pi - x)) / (5 * pi2 - 4 * x * (pi - x));
  const mag = Math.sqrt(s * s + c * c), inv = mag > 0 ? 1 / mag : 0;
  return [c * inv, s * inv];
}
{
  const p = criarPrng(700);
  let absMax = 0, ulpMax = 0;
  for (let k = 0; k < N; k++) {
    const x = uni(-Math.PI, Math.PI)(p), [c, s] = b2CosSin(x);
    absMax = Math.max(absMax, Math.abs(c - Math.cos(x)), Math.abs(s - Math.sin(x)));
    ulpMax = Math.max(ulpMax, ulps(c, Math.cos(x)), ulps(s, Math.sin(x)));
  }
  console.log(`erro absoluto máx ${absMax.toExponential(3)} · ${ulpMax.toExponential(3)} ulp contra o Math`);
}

console.log('\n4. identidade |sen² + cos² − 1| (amostras uniformes em |x| ≤ 63)');
const D = 134217729;
const erroQ = (a: number, q: number) => { const t = a * D, h = t - (t - a), l = a - h; return ((h * h - q) + 2 * h * l) + l * l; };
const exata = (s: number, c: number) => { const ps = s * s, pc = c * c; return (ps >= pc ? (ps - 1) + pc : (pc - 1) + ps) + (erroQ(s, ps) + erroQ(c, pc)); };
for (const n of [N, 6 * N]) {
  const p = criarPrng(800);
  const m = [0, 0, 0, 0]; // ingênua módulo, ingênua Math, exata módulo, exata Math
  for (let k = 0; k < n; k++) {
    const x = uni(-63, 63)(p), a = senCos(x), ms = Math.sin(x), mc = Math.cos(x);
    m[0] = Math.max(m[0]!, Math.abs(a.sen * a.sen + a.cos * a.cos - 1)); m[1] = Math.max(m[1]!, Math.abs(ms * ms + mc * mc - 1));
    m[2] = Math.max(m[2]!, Math.abs(exata(a.sen, a.cos))); m[3] = Math.max(m[3]!, Math.abs(exata(ms, mc)));
  }
  console.log(
    `${n} amostras: ingênua módulo ${
      m[0]!.toExponential(3)
    }, Math ${m[1]!.toExponential(3)} · exata módulo ${m[2]!.toExponential(3)}, Math ${m[3]!.toExponential(3)}`
  );
}
