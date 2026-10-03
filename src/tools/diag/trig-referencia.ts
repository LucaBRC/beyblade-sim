// claude---(trig)
// Referência exata (independente do Math do V8) para medir o erro verdadeiro em ulp: seno, cosseno e atan2 em ponto
// fixo com BigInt, 2⁻²⁰⁰ de resolução. Só para diagnóstico (trig-comparar.ts); lento (~dezenas de µs por chamada).

const B = 200n;
const UM = 1n << B;
const f64 = new Float64Array(1);
const u64 = new BigUint64Array(f64.buffer);

/** x = m·2^e exato (m inteiro com sinal); x finito */
function decompor(x: number): { m: bigint; e: number } {
  f64[0] = x;
  const bits = u64[0]!;
  const exp = Number((bits >> 52n) & 0x7ffn);
  let m = bits & 0xfffffffffffffn;
  if (exp > 0) m |= 1n << 52n;
  const e = (exp > 0 ? exp : 1) - 1075;
  return { m: bits >> 63n ? -m : m, e };
}

/** x·2²⁰⁰ (exato se o expoente de x ≥ −252; senão truncado) */
export function paraFixo(x: number): bigint {
  const { m, e } = decompor(x);
  const s = e + Number(B);
  return s >= 0 ? m << BigInt(s) : m / (1n << BigInt(-s));
}

const mul = (a: bigint, b: bigint): bigint => (a * b) >> B;
const div = (a: bigint, b: bigint): bigint => (a << B) / b;

function raizFixa(v: bigint): bigint {
  // √v em ponto fixo: isqrt(v·2²⁰⁰), por Newton
  const n = v << B;
  if (n <= 0n) return 0n;
  let x = 1n << BigInt((n.toString(2).length >> 1) + 1);
  for (;;) {
    const y = (x + n / x) >> 1n;
    if (y >= x) return x;
    x = y;
  }
}

/** atan(t) para |t| ≤ 1 (dois meios ângulos, depois a série) */
function atanPequeno(t: bigint): bigint {
  for (let i = 0; i < 2; i++) t = div(t, UM + raizFixa(UM + mul(t, t)));
  const t2 = mul(t, t);
  let termo = t, soma = 0n;
  for (let k = 0n; termo !== 0n; k++) {
    soma += termo / (2n * k + 1n);
    termo = -mul(termo, t2);
  }
  return 4n * soma;
}

/** π em ponto fixo (Machin: 16·atan(1/5) − 4·atan(1/239)) */
export const PI_FIXO = 16n * atanPequeno(UM / 5n) - 4n * atanPequeno(UM / 239n);

function senCosFixo(r: bigint): [bigint, bigint] {
  const r2 = mul(r, r);
  let s = 0n, c = 0n, ts = r, tc = UM;
  for (let k = 1n; ts !== 0n || tc !== 0n; k += 2n) {
    s += ts; c += tc;
    ts = -mul(ts, r2) / ((k + 1n) * (k + 2n));
    tc = -mul(tc, r2) / (k * (k + 1n));
  }
  return [s, c];
}

/** sen(x) e cos(x) exatos a ~2⁻¹⁹⁰ (redução por π/2 em ponto fixo) */
export function senCosExato(x: number): [bigint, bigint] {
  const X = paraFixo(x), meioPi = PI_FIXO / 2n;
  const k = (X + (X >= 0n ? meioPi / 2n : -meioPi / 2n)) / meioPi;
  const [s, c] = senCosFixo(X - k * meioPi);
  const q = Number(((k % 4n) + 4n) % 4n);
  return q === 0 ? [s, c] : q === 1 ? [c, -s] : q === 2 ? [-s, -c] : [-c, s];
}

/** atan2(y, x) exato para y, x finitos e não nulos */
export function atan2Exato(y: number, x: number): bigint {
  const a = decompor(Math.abs(y)), b = decompor(Math.abs(x));
  const s = Number(B) + a.e - b.e;
  const t = s >= 0 ? (a.m << BigInt(s)) / b.m : a.m / ((1n << BigInt(-s)) * b.m); // |y/x| em ponto fixo
  const ang = t <= UM ? atanPequeno(t) : PI_FIXO / 2n - atanPequeno(div(UM, t));
  const r = x > 0 ? ang : PI_FIXO - ang;
  return y < 0 ? -r : r;
}

/** √(Σ xᵢ²) exato a 2⁻²⁰⁰ (xᵢ finitos, |xᵢ| ≳ 2⁻²⁰⁰) */
export function hypotExato(...xs: number[]): bigint {
  let soma = 0n; // Σ xᵢ²·2⁴⁰⁰
  for (const x of xs) {
    const { m, e } = decompor(Math.abs(x));
    const s = 2 * e + 2 * Number(B);
    soma += s >= 0 ? (m * m) << BigInt(s) : (m * m) / (1n << BigInt(-s));
  }
  return raizFixa(soma >> B);
}

/** erro de v (double) contra o exato (ponto fixo) em ulp de v, com sinal e fração */
export function erroUlp(v: number, exato: bigint): number {
  if (v === 0) return exato === 0n ? 0 : Infinity;
  const { e } = decompor(v);
  const { m } = decompor(v);
  const bitsM = (m < 0n ? -m : m).toString(2).length;
  const expUlp = e + bitsM - 53; // ulp = 2^(expoente − 52); subnormal: 2^−1074
  const ulpFixo = Number(B) + Math.max(expUlp, -1074);
  const d = paraFixo(v) - exato;
  return ulpFixo >= 0 ? Number(d) / 2 ** ulpFixo : Number(d) * 2 ** -ulpFixo;
}
