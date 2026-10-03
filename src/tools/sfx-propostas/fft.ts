// claude---(sfx-novo)
// FFT radix-2 iterativa (in-place), convolução rápida e resumo do espectro.

export function fft(re: Float64Array, im: Float64Array, inversa = false): void {
  const n = re.length;
  for (let i = 1, j = 0; i < n; i++) {
    let bit = n >> 1;
    for (; j & bit; bit >>= 1) j ^= bit;
    j ^= bit;
    if (i < j) { [re[i], re[j]] = [re[j]!, re[i]!]; [im[i], im[j]] = [im[j]!, im[i]!]; }
  }
  for (let tam = 2; tam <= n; tam <<= 1) {
    const ang = ((inversa ? 2 : -2) * Math.PI) / tam, wr = Math.cos(ang), wi = Math.sin(ang);
    for (let i = 0; i < n; i += tam) {
      let cr = 1, ci = 0;
      for (let k = 0; k < tam / 2; k++) {
        const a = i + k, b = a + tam / 2;
        const tr = re[b]! * cr - im[b]! * ci, ti = re[b]! * ci + im[b]! * cr;
        re[b] = re[a]! - tr; im[b] = im[a]! - ti; re[a] = re[a]! + tr; im[a] = im[a]! + ti;
        const ncr = cr * wr - ci * wi; ci = cr * wi + ci * wr; cr = ncr;
      }
    }
  }
  if (inversa) for (let i = 0; i < n; i++) { re[i] = re[i]! / n; im[i] = im[i]! / n; }
}

const potencia2 = (n: number) => { let p = 1; while (p < n) p <<= 1; return p; };

/** Convolução linear x * h (comprimento x + h − 1). */
export function convolver(x: Float32Array, h: Float32Array): Float32Array {
  const n = potencia2(x.length + h.length - 1);
  const ar = new Float64Array(n), ai = new Float64Array(n), br = new Float64Array(n), bi = new Float64Array(n);
  ar.set(x); br.set(h);
  fft(ar, ai); fft(br, bi);
  for (let i = 0; i < n; i++) {
    const r = ar[i]! * br[i]! - ai[i]! * bi[i]!;
    ai[i] = ar[i]! * bi[i]! + ai[i]! * br[i]!; ar[i] = r;
  }
  fft(ar, ai, true);
  const out = new Float32Array(x.length + h.length - 1);
  for (let i = 0; i < out.length; i++) out[i] = ar[i]!;
  return out;
}

/** Centroide e pico do espectro de potência (janela de Hann sobre até 2^16 amostras do começo do som). */
export function espectro(x: Float32Array, taxa: number): { centroide: number; dominante: number } {
  const m = Math.min(x.length, 65536), n = potencia2(m);
  const re = new Float64Array(n), im = new Float64Array(n);
  for (let i = 0; i < m; i++) re[i] = x[i]! * (0.5 - 0.5 * Math.cos((2 * Math.PI * i) / Math.max(1, m - 1)));
  fft(re, im);
  let s = 0, sf = 0, max = 0, dom = 0;
  for (let k = 1; k < n / 2; k++) {
    const p = re[k]! * re[k]! + im[k]! * im[k]!, f = (k * taxa) / n;
    s += p; sf += p * f;
    if (p > max) { max = p; dom = f; }
  }
  return { centroide: s > 0 ? sf / s : 0, dominante: dom };
}
