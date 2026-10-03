// claude---(sfx-novo)
// Blocos de síntese e processamento, todos determinísticos (PRNG com semente). Mono Float32 a 48 kHz.

import { criarPrng, proximo, type Prng } from '../../core/prng.ts';
import { TAXA } from './wav.ts';

export type Sinal = Float32Array;
export const amostras = (s: number) => Math.max(1, Math.round(s * TAXA));
export const novo = (s: number): Sinal => new Float32Array(amostras(s));
export const rng = (semente: number) => criarPrng(semente);
/** uniforme em [a, b) */
export const entre = (p: Prng, a: number, b: number) => a + (b - a) * proximo(p);

export function ruido(s: number, p: Prng): Sinal {
  const x = novo(s);
  for (let i = 0; i < x.length; i++) x[i] = 2 * proximo(p) - 1;
  return x;
}

export type TipoFiltro = 'lp' | 'hp' | 'bp' | 'pico' | 'graves' | 'agudos';

/** Coeficientes RBJ (Audio EQ Cookbook) normalizados: [b0, b1, b2, a1, a2]. `g` em dB (pico e prateleiras). */
function coef(tipo: TipoFiltro, f: number, q: number, g = 0): number[] {
  const w = (2 * Math.PI * Math.min(f, TAXA * 0.49)) / TAXA, c = Math.cos(w), al = Math.sin(w) / (2 * q), A = 10 ** (g / 40);
  let b: number[], a: number[];
  if (tipo === 'lp') { b = [(1 - c) / 2, 1 - c, (1 - c) / 2]; a = [1 + al, -2 * c, 1 - al]; }
  else if (tipo === 'hp') { b = [(1 + c) / 2, -(1 + c), (1 + c) / 2]; a = [1 + al, -2 * c, 1 - al]; }
  else if (tipo === 'bp') { b = [al, 0, -al]; a = [1 + al, -2 * c, 1 - al]; }
  else if (tipo === 'pico') { b = [1 + al * A, -2 * c, 1 - al * A]; a = [1 + al / A, -2 * c, 1 - al / A]; }
  else {
    const s = 2 * Math.sqrt(A) * al, m = tipo === 'graves' ? -1 : 1;
    b = [A * (A + 1 + m * (A - 1) * c + s), -2 * m * A * (A - 1 + m * (A + 1) * c), A * (A + 1 + m * (A - 1) * c - s)];
    a = [A + 1 - m * (A - 1) * c + s, 2 * m * (A - 1 - m * (A + 1) * c), A + 1 - m * (A - 1) * c - s];
  }
  return [b[0]! / a[0]!, b[1]! / a[0]!, b[2]! / a[0]!, a[1]! / a[0]!, a[2]! / a[0]!];
}

/**
 * Biquad. `f` pode ser número ou função do tempo (s): aí os coeficientes são refeitos a cada 32 amostras (varredura).
 */
export function filtrar(x: Sinal, tipo: TipoFiltro, f: number | ((t: number) => number), q = 0.707, g = 0): Sinal {
  const y = new Float32Array(x.length);
  let k = coef(tipo, typeof f === 'number' ? f : f(0), q, g);
  let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
  for (let i = 0; i < x.length; i++) {
    if (typeof f !== 'number' && i % 32 === 0) k = coef(tipo, Math.max(20, f(i / TAXA)), q, g);
    const v = k[0]! * x[i]! + k[1]! * x1 + k[2]! * x2 - k[3]! * y1 - k[4]! * y2;
    x2 = x1; x1 = x[i]!; y2 = y1; y1 = v; y[i] = v;
  }
  return y;
}

/** Banda: passa-alta e passa-baixa em série. */
export const banda = (x: Sinal, de: number, ate: number) => filtrar(filtrar(x, 'hp', de), 'lp', ate);

/** Multiplica pela envoltória env(t) (t em s). */
export function envolver(x: Sinal, env: (t: number) => number): Sinal {
  for (let i = 0; i < x.length; i++) x[i] = x[i]! * env(i / TAXA);
  return x;
}

/** Ataque linear de `a` s e queda exponencial de constante `tau` s. */
export const ad = (a: number, tau: number) => (t: number) => (t < a ? t / a : Math.exp(-(t - a) / tau));

export interface Modo { readonly f: number; readonly tau: number; readonly amp: number; readonly fase?: number; readonly glide?: number }

/** Soma de senos amortecidos (síntese modal). `glide` = fator de frequência no fim de 1 s (queda de tom). */
export function modal(modos: readonly Modo[], s: number): Sinal {
  const x = novo(s);
  for (const m of modos) {
    let fase = m.fase ?? 0;
    for (let i = 0; i < x.length; i++) {
      const t = i / TAXA, f = m.glide ? m.f * m.glide ** Math.min(t, 1) : m.f;
      fase += (2 * Math.PI * f) / TAXA;
      x[i]! += m.amp * Math.exp(-t / m.tau) * Math.sin(fase);
    }
  }
  return x;
}

/** Soma `y` em `x` a partir de `em` s, com ganho. Cresce `x` se precisar (devolve o novo). */
export function somar(x: Sinal, y: Sinal, em = 0, ganho = 1): Sinal {
  const ini = Math.round(em * TAXA), fim = ini + y.length;
  const out = fim > x.length ? (() => { const z = new Float32Array(fim); z.set(x); return z; })() : x;
  for (let i = 0; i < y.length; i++) if (ini + i >= 0) out[ini + i]! += y[i]! * ganho;
  return out;
}

export const ganho = (x: Sinal, g: number) => { for (let i = 0; i < x.length; i++) x[i] = x[i]! * g; return x; };
export const dbParaLin = (d: number) => 10 ** (d / 20);

/** Saturação suave (tanh) com ganho de entrada; devolve no mesmo nível de pico aproximado. */
export function saturar(x: Sinal, drive: number): Sinal {
  const n = Math.tanh(drive);
  for (let i = 0; i < x.length; i++) x[i] = Math.tanh(x[i]! * drive) / n;
  return x;
}

/** Fade de entrada e saída (s) e corte do silêncio inicial abaixo de `limiar` (amplitude). */
export function aparar(x: Sinal, limiar = 0.003, fadeOut = 0.01): Sinal {
  let ini = 0;
  while (ini < x.length - 1 && Math.abs(x[ini]!) < limiar) ini++;
  let fim = x.length;
  while (fim > ini + 1 && Math.abs(x[fim - 1]!) < limiar * 0.3) fim--;
  const y = x.slice(Math.max(0, ini - 24), fim);
  const nf = Math.min(amostras(fadeOut), y.length);
  for (let i = 0; i < nf; i++) y[y.length - 1 - i] = y[y.length - 1 - i]! * (i / nf);
  return y;
}

/** Fecha um loop: soma a cauda (crossfade de `xf` s, potência constante) no começo e corta a cauda. */
export function fecharLoop(x: Sinal, xf: number): Sinal {
  const n = amostras(xf), y = x.slice(0, x.length - n);
  for (let i = 0; i < n; i++) {
    const t = i / n;
    y[i] = y[i]! * Math.sin((t * Math.PI) / 2) + x[x.length - n + i]! * Math.cos((t * Math.PI) / 2);
  }
  return y;
}

/** Pico absoluto. */
export const picoAbs = (x: Sinal) => x.reduce((m, v) => Math.max(m, Math.abs(v)), 0);
