// claude---(sfx-novo)
// Direção C: arcade exagerado de anime (Metal Fight). O choque vira um "CLANG" mais grave e mais longo, com
// um sopro curto antes, um soco de subgrave e reverb de arena (RT60 1,8 s). O lançamento ganha um crescendo,
// o ring-out um sopro grande, e tudo o que é de arena passa pelo mesmo reverb; a mesa usa uma sala pequena.

import { ad, envolver, fecharLoop, filtrar, ganho, modal, novo, ruido, rng, saturar, somar, type Sinal } from './dsp.ts';
import { borracha, bipe, catraca, crepitar, madeira, metal, quiques, whoosh } from './receitas.ts';
import { giroRuido, rpmConstante } from './giro.ts';
import { comReverb, respostaSala } from './mix.ts';
import type { Direcao, MaterialPonta } from './eventos.ts';

let _arena: Float32Array | null = null, _sala: Float32Array | null = null;
const arena = () => (_arena ??= respostaSala(1.8, 900, 6000));
const sala = () => (_sala ??= respostaSala(0.5, 901, 8000));

/** Soco de subgrave: seno de 90 Hz caindo para ~35 Hz. */
const soco = (amp: number, tau = 0.12) => modal([{ f: 90, tau, amp, glide: 0.4 }], tau * 6);

/** CLANG: sopro curto que entra no choque, metal grave e longo, soco e reverb. `forca` de 0 a 1. */
function clang(forca: number, semente: number): Sinal {
  const f0 = 1500 - 650 * forca, tau = 0.12 + 0.6 * forca;
  let x = whoosh(0.08 + 0.1 * forca, 1500, 6000, semente + 50, 1, 0.9);
  const pre = x.length / 48000;
  x = somar(x, metal({ f0, tau, dur: tau * 5, semente, estalo: 0.25 + 0.3 * forca, corpo: 0.3 + 0.5 * forca, agudo: 0.45 }), pre);
  x = somar(x, soco(0.4 + 0.9 * forca), pre);
  if (forca > 0.9) x = somar(x, crepitar(0.6, 300, semente + 9), pre, 0.6);
  return comReverb(saturar(x, 1 + forca), arena(), 0.25 + 0.15 * forca);
}

function lancamento(): Sinal {
  let x = catraca(0.6, 60, 220, 61);
  x = somar(x, whoosh(0.65, 300, 6000, 66, 2, 0.95), 0, 0.7); // crescendo até a soltura
  x = somar(x, metal({ f0: 2000, tau: 0.08, dur: 0.5, semente: 62, estalo: 0.4, corpo: 0.3 }), 0.6, 0.8);
  x = somar(x, soco(0.8), 0.6);
  x = somar(x, whoosh(1.2, 5000, 400, 63, 0.8, 0.1), 0.6, 0.8);
  return comReverb(x, arena(), 0.3);
}

function ringout(): Sinal {
  let x = clang(0.85, 72);
  x = somar(x, whoosh(1.4, 700, 4000, 73, 1.4, 0.35), 0.1, 0.9); // voa para fora
  x = somar(x, filtrar(clang(0.5, 74), 'lp', 1800), 0.9, 0.5); // bate longe
  return comReverb(x, arena(), 0.2);
}

function parou(): Sinal {
  const dur = 1.8, raspa = filtrar(ruido(dur, rng(81)), 'bp', (t) => 2600 - 1200 * t, 1.5);
  let x = envolver(raspa, (t) => 0.5 * (1 + Math.sin(2 * Math.PI * (12 * t - 3 * t * t))) * Math.min(1, t / 0.15) * Math.max(0, 1 - t / dur));
  // a "queda de tom" do anime quando o bey morre: ruído que desce de 3 kHz a 300 Hz
  x = somar(x, whoosh(1.4, 3000, 300, 85, 3, 0.2), 0.1, 0.5);
  [1.35, 1.55, 1.66].forEach((t, i) => { x = somar(x, metal({ f0: 1900, tau: 0.08, dur: 0.4, semente: 82 + i, estalo: 0.2, corpo: 0.2 }), t, 0.5 / (1 + i)); });
  return comReverb(x, arena(), 0.3);
}

function tombou(): Sinal {
  let x = whoosh(0.3, 2500, 700, 91, 1.2, 0.3);
  x = somar(x, quiques((a, i) => ganho(clang(0.25, 92 + i), a), 3, 0.12, 0.6), 0.22);
  return x;
}

function vitoria(): Sinal {
  // sopro que sobe, CLANG e um acorde brilhante de serras filtradas (dó maior aberto), sem torcida
  let x = whoosh(0.35, 500, 8000, 401, 1.5, 0.95);
  x = somar(x, clang(0.6, 402), 0.33, 0.8);
  const acorde = novo(1.3);
  [261.6, 392, 523.3, 659.3, 784].forEach((f, k) => {
    for (let i = 0; i < acorde.length; i++) {
      const t = i / 48000, ph = (f * t * (1 + 0.002 * k)) % 1;
      acorde[i]! += (2 * ph - 1) * 0.2 * Math.min(1, t / 0.02) * Math.exp(-t / 0.55);
    }
  });
  x = somar(x, filtrar(acorde, 'lp', (t) => 6000 * Math.exp(-t / 0.5) + 800), 0.35, 0.9);
  return comReverb(x, arena(), 0.3);
}

export function gerarC(id: string): Sinal {
  if (id.startsWith('giro_')) {
    const [, ponta, rpm] = id.split('_');
    return fecharLoop(giroRuido(rpmConstante(Number(rpm), 2.1), ponta as MaterialPonta, 300, true), 0.1);
  }
  switch (id) {
    case 'contagem_321': {
      let x = novo(1.7);
      [0, 0.75, 1.5].forEach((t) => { x = somar(x, somar(bipe(587, 0.18, 1.3), soco(0.5, 0.05)), t); });
      return comReverb(x, arena(), 0.35);
    }
    case 'contagem_go': return somar(
      comReverb(somar(bipe(1175, 0.5, 1.3), whoosh(0.7, 400, 7000, 11, 1.4, 0.85), 0, 0.6), arena(), 0.35), clang(0.4, 12), 0.05, 0.5
    );
    case 'lancamento': return lancamento();
    case 'choque_leve': return clang(0.15, 101);
    case 'choque_medio_1': return clang(0.4, 111);
    case 'choque_medio_2': return clang(0.42, 112);
    case 'choque_medio_3': return clang(0.38, 113);
    case 'choque_forte': return clang(0.7, 121);
    case 'choque_fortissimo': return clang(1, 131);
    case 'faisca': return comReverb(crepitar(0.6, 320, 21), arena(), 0.25);
    case 'borracha_leve': return comReverb(somar(borracha(150, 0.05, 0.3, 31, 1.3), soco(0.3)), arena(), 0.2);
    case 'borracha_forte': return comReverb(saturar(somar(borracha(110, 0.09, 0.5, 32, 2), soco(0.8)), 1.5), arena(), 0.3);
    case 'raspao_loop': {
      const r = filtrar(ruido(2.1, rng(41)), 'bp', 3500, 0.7);
      const a = filtrar(ruido(2.1, rng(42)), 'lp', 60);
      return fecharLoop(saturar(r.map((v, i) => v * (0.5 + 6 * Math.abs(a[i]!))), 1.5), 0.1);
    }
    case 'parede': return comReverb(somar(clang(0.5, 51), soco(0.9, 0.08)), arena(), 0.15);
    case 'ringout': return ringout();
    case 'parou': return parou();
    case 'tombou': return tombou();
    case 'mesa_madeira': return comReverb(
      saturar(somar(quiques((a, i) => madeira(a, 200 + i, 0.5), 7, 0.3, 0.65), envolver(filtrar(ruido(0.1, rng(9)), 'lp', 300), ad(0.001, 0.03)), 0, 0.6), 2),
      sala(), 0.35
    );
    case 'vitoria': return vitoria();
  }
  throw new Error(`C: evento sem receita: ${id}`);
}

export const DIRECAO_C: Direcao = {
  letra: 'C', nome: 'Arcade de anime',
  resumo: 'Exagerado como no Metal Fight: choque "CLANG" mais grave (f0 de 1500 a 850 Hz) e longo (tau até 0,72 s), com sopro antes, '
    + 'soco de subgrave (90→35 Hz), saturação e reverb de arena (RT60 1,8 s). Lançamento em crescendo, ring-out com sopro grande, '
    + 'parou com a queda de tom do anime, giro com o ar picotado mais forte e um ronco grave, stinger com acorde e CLANG.',
  gerar: gerarC,
  giroContinuo: (rpm, ponta, s) => giroRuido(rpm, ponta, s, true),
};
