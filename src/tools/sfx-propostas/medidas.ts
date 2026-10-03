// claude---(sfx-novo)
// Medidas de nível e espectro. Loudness pela ITU-R BS.1770-4 (EBU R128): ponderação K (coeficientes publicados
// para 48 kHz), blocos de 400 ms com 75% de sobreposição, porta absoluta de −70 LUFS e relativa de −10 LU.
// O pico é de amostra (sem sobreamostragem: não é true peak).

import { TAXA, quantizar16 } from './wav.ts';
import { espectro } from './fft.ts';

const K1 = { b: [1.53512485958697, -2.69169618940638, 1.19839281085285], a: [-1.69065929318241, 0.73248077421585] };
const K2 = { b: [1.0, -2.0, 1.0], a: [-1.99004745483398, 0.99007225036621] };

function biquadFixo(x: Float32Array, k: { b: number[]; a: number[] }): Float32Array {
  const [b0, b1, b2] = k.b as [number, number, number], [a1, a2] = k.a as [number, number];
  const y = new Float32Array(x.length);
  let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
  for (let i = 0; i < x.length; i++) {
    const v = b0 * x[i]! + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2;
    x2 = x1; x1 = x[i]!; y2 = y1; y1 = v; y[i] = v;
  }
  return y;
}

/** Potência média ponderada K de cada bloco de 400 ms (passo de 100 ms), somada nos canais (G = 1). */
function potenciasDosBlocos(canais: readonly Float32Array[]): number[] {
  const bloco = Math.round(0.4 * TAXA), passo = Math.round(0.1 * TAXA);
  const n = Math.max(canais[0]!.length, bloco); // som curto: completa com silêncio até um bloco
  const pesados = canais.map((c) => {
    const x = new Float32Array(n); x.set(c);
    const y = biquadFixo(biquadFixo(x, K1), K2);
    const acum = new Float64Array(n + 1);
    for (let i = 0; i < n; i++) acum[i + 1] = acum[i]! + y[i]! * y[i]!;
    return acum;
  });
  const z: number[] = [];
  for (let ini = 0; ini + bloco <= n; ini += passo) {
    let s = 0;
    for (const a of pesados) s += (a[ini + bloco]! - a[ini]!) / bloco;
    z.push(s);
  }
  return z;
}

const lufs = (z: number) => -0.691 + 10 * Math.log10(z);

/** Loudness integrado, LUFS (−Infinity se tudo cair na porta). */
export function loudnessIntegrado(canais: readonly Float32Array[]): number {
  const z = potenciasDosBlocos(canais).filter((p) => p > 0 && lufs(p) > -70);
  if (z.length === 0) return -Infinity;
  const media = (v: number[]) => v.reduce((s, p) => s + p, 0) / v.length;
  const relativo = lufs(media(z)) - 10;
  const passaram = z.filter((p) => lufs(p) > relativo);
  return lufs(media(passaram));
}

/** Loudness momentâneo máximo (o bloco de 400 ms mais alto), LUFS: a medida usada para os sons curtos. */
export function momentaneoMax(canais: readonly Float32Array[]): number {
  const z = potenciasDosBlocos(canais);
  return z.length ? lufs(Math.max(...z)) : -Infinity;
}

export const db = (x: number) => 20 * Math.log10(Math.max(x, 1e-12));

export interface Medida {
  /** pico de amostra, dBFS */ readonly pico: number;
  /** RMS do arquivo inteiro, dBFS */ readonly rms: number;
  readonly lufsI: number;
  readonly lufsM: number;
  /** centroide espectral e frequência de maior energia, Hz */ readonly centroide: number;
  readonly dominante: number;
  /** amostras que, quantizadas em 16 bits, batem no teto (|v| ≥ 32735, ou seja |x| ≥ 0,999) */ readonly saturadas: number;
  readonly duracao: number;
}

export function medir(canais: readonly Float32Array[]): Medida {
  let pico = 0, soma = 0, sat = 0;
  const n = canais[0]!.length;
  for (const c of canais) for (let i = 0; i < n; i++) {
    const a = Math.abs(c[i]!);
    if (a > pico) pico = a;
    soma += a * a;
    if (Math.abs(quantizar16(c[i]!)) >= 32735) sat++;
  }
  const { centroide, dominante } = espectro(canais[0]!, TAXA);
  return {
    pico: db(pico), rms: db(Math.sqrt(soma / (n * canais.length))), lufsI: loudnessIntegrado(canais),
    lufsM: momentaneoMax(canais), centroide, dominante, saturadas: sat, duracao: n / TAXA,
  };
}
