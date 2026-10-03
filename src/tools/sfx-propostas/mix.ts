// claude---(sfx-novo)
// Reverb de arena (convolução com resposta sintética), limitador de pico e normalização de loudness.

import { convolver } from './fft.ts';
import { amostras, dbParaLin, filtrar, ganho, novo, rng, entre, type Sinal } from './dsp.ts';
import { momentaneoMax, loudnessIntegrado } from './medidas.ts';
import { TAXA } from './wav.ts';

/**
 * Resposta ao impulso de uma sala grande: pré-atraso, 10 reflexões iniciais e cauda de ruído com queda
 * exponencial (RT60 = `rt60` s) que escurece com o tempo (o ar e as paredes comem o agudo primeiro).
 */
export function respostaSala(rt60: number, semente: number, brilho = 7000): Sinal {
  const p = rng(semente), pre = 0.018, h = novo(rt60 * 1.1 + pre);
  for (let k = 0; k < 10; k++) h[amostras(pre + entre(p, 0.004, 0.07))]! += entre(p, -0.5, 0.5) * (1 - k / 12);
  const cauda = novo(rt60 * 1.1);
  for (let i = 0; i < cauda.length; i++) cauda[i] = (2 * entre(p, 0, 1) - 1) * Math.exp((-6.91 * i) / (rt60 * TAXA));
  const escura = filtrar(cauda, 'lp', (t) => brilho * Math.exp(-t / (rt60 * 0.45)) + 900);
  const ini = amostras(pre + 0.01);
  for (let i = 0; i < escura.length && ini + i < h.length; i++) h[ini + i]! += escura[i]! * 0.35 * Math.min(1, i / 480);
  return h;
}

/** Mistura molhada: seco + `mistura` × reverb (o reverb é normalizado pela energia da resposta). */
export function comReverb(x: Sinal, h: Sinal, mistura: number): Sinal {
  let e = 0;
  for (const v of h) e += v * v;
  const molhado = convolver(x, h), k = mistura / Math.sqrt(e), out = new Float32Array(molhado.length);
  for (let i = 0; i < out.length; i++) out[i] = (x[i] ?? 0) + molhado[i]! * k;
  // corta a cauda abaixo de −70 dB do pico
  let pico = 0;
  for (const v of out) pico = Math.max(pico, Math.abs(v));
  let fim = out.length;
  while (fim > 1 && Math.abs(out[fim - 1]!) < pico * 3e-4) fim--;
  return out.slice(0, fim);
}

/**
 * Limitador de pico com antecipação (`look` s): o ganho já está baixo quando o pico chega, e volta com
 * constante `rel` s. Canais ligados (o mesmo ganho em todos). Teto em dBFS.
 */
export function limitar(canais: Sinal[], tetoDb = -1, look = 0.002, rel = 0.08): Sinal[] {
  const teto = dbParaLin(tetoDb), n = canais[0]!.length, la = amostras(look);
  const precisa = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    let a = 0;
    for (const c of canais) a = Math.max(a, Math.abs(c[i]!));
    precisa[i] = a > teto ? teto / a : 1;
  }
  const g = new Float32Array(n), kr = Math.exp(-1 / (rel * TAXA));
  let atual = 1;
  for (let i = 0; i < n; i++) {
    let alvo = 1;
    for (let j = i; j < Math.min(n, i + la + 1); j++) alvo = Math.min(alvo, precisa[j]!);
    // desce em rampa até o alvo dentro da antecipação; sobe devagar
    atual = alvo < atual ? Math.max(alvo, atual - (atual - alvo) / Math.max(1, la / 2)) : alvo - (alvo - atual) * kr;
    g[i] = Math.min(atual, precisa[i]!);
  }
  return canais.map((c) => c.map((v, i) => v * g[i]!));
}

/** Leva um som curto a `alvo` LUFS momentâneo máximo; um loop (`loop`), a `alvo` LUFS integrado. Teto −1 dBFS. */
export function normalizar(x: Sinal, alvo: number, loop = false): Sinal {
  const medido = loop ? loudnessIntegrado([x]) : momentaneoMax([x]);
  if (!Number.isFinite(medido)) return x;
  const y = ganho(x.slice(), dbParaLin(alvo - medido));
  return limitar([y])[0]!;
}
