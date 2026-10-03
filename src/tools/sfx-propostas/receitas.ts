// claude---(sfx-novo)
// Receitas de síntese usadas pelas direções A (procedural realista) e C (arcade de anime).

import {
  ad, banda, entre, envolver, filtrar, modal, novo, ruido, rng, somar, ganho, type Modo, type Sinal,
} from './dsp.ts';
import { TAXA } from './wav.ts';

/** Razões de modos de uma placa/anel metálico fino (inarmônicas), como no sintese.py do acervo. */
const RAZOES_METAL = [1, 1.47, 2.09, 2.76, 3.43, 4.19, 5.4, 6.55, 8.93, 11.2];

export interface Metal {
  readonly f0: number; readonly tau: number; readonly dur: number; readonly semente: number;
  /** nível do estalo de contato (ruído agudo de 2 ms) */ readonly estalo: number;
  /** nível do "thunk" grave com queda de tom */ readonly corpo: number;
  /** quanto os modos agudos morrem mais rápido (tau_i = tau / (1 + agudo·i)) */ readonly agudo?: number;
}

/** Choque metálico por síntese modal: 10 modos inarmônicos, cada um em par levemente desafinado (batimento). */
export function metal(m: Metal): Sinal {
  const p = rng(m.semente), modos: Modo[] = [];
  RAZOES_METAL.forEach((r, i) => {
    const f = m.f0 * r * entre(p, 0.97, 1.03);
    if (f > 18000) return;
    const tau = m.tau / (1 + (m.agudo ?? 0.7) * i), amp = entre(p, 0.55, 1) / (1 + 0.35 * i);
    modos.push({ f, tau, amp, fase: entre(p, 0, 6.28) });
    modos.push({ f: f * entre(p, 1.002, 1.006), tau: tau * 0.9, amp: amp * 0.5, fase: entre(p, 0, 6.28) });
  });
  let x = modal(modos, m.dur);
  const estalo = envolver(banda(ruido(0.02, p), 2000, 14000), ad(0.0003, 0.0018));
  x = somar(x, estalo, 0, m.estalo * 6);
  if (m.corpo > 0) x = somar(x, modal([{ f: 150, tau: 0.045, amp: m.corpo, glide: 0.45 }], 0.3));
  return envolver(x, (t) => Math.min(1, (m.dur - t) / 0.03));
}

/** Baque abafado de borracha: seno grave com queda de tom, ruído passa-baixa e uma ressonância plástica surda. */
export function borracha(f: number, tau: number, dur: number, semente: number, peso = 1): Sinal {
  const p = rng(semente);
  let x = modal([{ f, tau, amp: 1, glide: 0.6 }, { f: 620 * entre(p, 0.95, 1.05), tau: tau * 0.35, amp: 0.25 }], dur);
  x = somar(x, envolver(filtrar(ruido(dur, p), 'lp', 900), ad(0.001, tau * 0.3)), 0, 0.6);
  if (peso > 1) x = somar(x, modal([{ f: 70, tau: tau * 1.5, amp: (peso - 1) * 0.8, glide: 0.6 }], dur));
  return x;
}

/** Sopro de ruído com o centro da banda indo de `de` a `ate` Hz (exponencial) e envoltória em sino. */
export function whoosh(dur: number, de: number, ate: number, semente: number, q = 1.2, pico = 0.5): Sinal {
  const x = filtrar(ruido(dur, rng(semente)), 'bp', (t) => de * (ate / de) ** (t / dur), q);
  return envolver(x, (t) => {
    const u = t / dur;
    return u < pico ? Math.sin((u / pico) * Math.PI / 2) ** 2 : Math.cos(((u - pico) / (1 - pico)) * Math.PI / 2) ** 2;
  });
}

/** Catraca do lançador: cliques de ruído acelerando de `taxa0` a `taxa1` por segundo, com um zíper por baixo. */
export function catraca(dur: number, taxa0: number, taxa1: number, semente: number): Sinal {
  const p = rng(semente);
  let x = novo(dur);
  for (let t = 0; t < dur;) {
    const u = t / dur, clique = envolver(banda(ruido(0.004, p), 1500, 9000), ad(0.0002, 0.0012));
    x = somar(x, clique, t, entre(p, 0.6, 1) * (0.5 + 0.5 * u));
    t += 1 / (taxa0 + (taxa1 - taxa0) * u * u);
  }
  const ziper = filtrar(ruido(dur, p), 'bp', (t) => 1500 * (3.5) ** (t / dur), 1.5);
  return somar(x, envolver(ziper, (t) => 0.25 * (t / dur)));
}

/** Faíscas: estalos de Poisson (seno amortecido de 4,5 a 9,5 kHz) com taxa caindo. */
export function crepitar(dur: number, taxa: number, semente: number): Sinal {
  const p = rng(semente);
  let x = novo(dur);
  for (let t = 0; t < dur;) {
    t += -Math.log(1 - entre(p, 0, 0.999)) / (taxa * Math.exp(-t / (dur * 0.35)));
    if (t >= dur) break;
    const a = -Math.log(1 - entre(p, 0, 0.999)) * 0.3;
    x = somar(x, modal([{ f: entre(p, 4500, 9500), tau: entre(p, 0.0004, 0.0012), amp: a }], 0.006), t);
  }
  return filtrar(x, 'hp', 2500);
}

/** Batida em madeira (mesa): modos graves bem amortecidos, um clique e o anel curto do bey metálico. */
export function madeira(amp: number, semente: number, anelMetal = 0.25): Sinal {
  const p = rng(semente), mods: Modo[] = [190, 430, 780, 1240, 2100, 3300].map((f, i) => ({
    f: f * entre(p, 0.94, 1.06), tau: 0.03 / (1 + 0.6 * i), amp: 1 / (1 + 0.5 * i), fase: entre(p, 0, 6),
  }));
  let x = somar(modal(mods, 0.25), envolver(banda(ruido(0.01, p), 800, 6000), ad(0.0002, 0.0015)), 0, 0.8);
  if (anelMetal > 0) x = somar(x, metal({ f0: 2600 * entre(p, 0.9, 1.1), tau: 0.05, dur: 0.25, semente: semente + 7, estalo: 0, corpo: 0 }), 0, anelMetal);
  return ganho(x, amp);
}

/** Quiques: `n` batidas com intervalo e amplitude caindo em progressão geométrica (bola que perde energia). */
export function quiques(batida: (amp: number, i: number) => Sinal, n: number, intervalo0: number, e: number, amp0 = 1): Sinal {
  let x = novo(0.05), t = 0, dt = intervalo0, a = amp0;
  for (let i = 0; i < n; i++) {
    x = somar(x, batida(a, i), t);
    t += dt; dt *= e; a *= e * 1.05;
  }
  return x;
}

/** Bipe de contagem: onda quase quadrada suave (harmônicos ímpares até o 7º) com ataque curto. */
export function bipe(f: number, dur: number, brilho = 1): Sinal {
  const x = novo(dur);
  for (let i = 0; i < x.length; i++) {
    const t = i / TAXA;
    let v = 0;
    for (let h = 1; h <= 7; h += 2) v += Math.sin(2 * Math.PI * f * h * t) / (h ** (2 - brilho * 0.8));
    x[i] = v * Math.min(1, t / 0.004) * Math.min(1, (dur - t) / 0.04);
  }
  return x;
}

/** Acorde de "metal brilhante" (sinos modais) arpejado: cada nota começa `passo` s depois da anterior. */
export function arpejoSinos(notas: readonly number[], passo: number, tau: number, semente: number): Sinal {
  let x = novo(0.1);
  notas.forEach((f, i) => {
    x = somar(x, metal({ f0: f, tau, dur: tau * 5, semente: semente + i, estalo: 0.02, corpo: 0, agudo: 0.35 }), i * passo, 1 / (1 + 0.15 * i));
  });
  return x;
}
