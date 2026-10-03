// claude---(sfx-novo)
// Direção A: síntese procedural "de verdade". Peças pequenas de metal e plástico: choques curtos e brilhantes
// (síntese modal, o tom cai e o anel cresce com a força), borracha abafada, sopros de ruído filtrado, giro de ruído.

import { ad, banda, envolver, fecharLoop, filtrar, ganho, modal, novo, ruido, rng, saturar, somar, type Sinal } from './dsp.ts';
import { borracha, bipe, catraca, crepitar, madeira, metal, quiques, whoosh, arpejoSinos } from './receitas.ts';
import { giroRuido, rpmConstante } from './giro.ts';
import { type Direcao, type MaterialPonta } from './eventos.ts';

const CHOQUE: Record<string, Parameters<typeof metal>[0]> = {
  choque_leve: { f0: 3300, tau: 0.03, dur: 0.3, semente: 101, estalo: 0.06, corpo: 0 },
  choque_medio_1: { f0: 2500, tau: 0.06, dur: 0.45, semente: 111, estalo: 0.12, corpo: 0.15 },
  choque_medio_2: { f0: 2300, tau: 0.06, dur: 0.45, semente: 112, estalo: 0.12, corpo: 0.15 },
  choque_medio_3: { f0: 2700, tau: 0.06, dur: 0.45, semente: 113, estalo: 0.12, corpo: 0.15 },
  choque_forte: { f0: 1800, tau: 0.12, dur: 0.75, semente: 121, estalo: 0.22, corpo: 0.35 },
  choque_fortissimo: { f0: 1300, tau: 0.22, dur: 1.2, semente: 131, estalo: 0.35, corpo: 0.6 },
};

/** Parede do estádio (plástico grosso): modos graves amortecidos e um baque de 110 Hz. */
function parede(semente: number): Sinal {
  const p = rng(semente);
  const x = modal([280, 610, 1050, 1720, 2900].map((f, i) => ({ f, tau: 0.04 / (1 + 0.5 * i), amp: 1 / (1 + 0.4 * i) })), 0.4);
  const y = somar(x, modal([{ f: 110, tau: 0.05, amp: 0.4, glide: 0.6 }], 0.4));
  const z = somar(y, metal({ f0: 2100, tau: 0.05, dur: 0.3, semente: semente + 1, estalo: 0.1, corpo: 0 }), 0, 0.35);
  return saturar(somar(z, envolver(banda(ruido(0.02, p), 1000, 8000), ad(0.0003, 0.002)), 0, 0.5), 1.5);
}

function lancamento(): Sinal {
  let x = catraca(0.55, 45, 130, 61);
  x = somar(x, metal({ f0: 2800, tau: 0.025, dur: 0.25, semente: 62, estalo: 0.2, corpo: 0 }), 0.55, 0.6);
  x = somar(x, whoosh(0.9, 3000, 9000, 63, 0.8, 0.15), 0.55, 0.5);
  x = somar(x, whoosh(0.8, 1600, 400, 64, 0.9, 0.2), 0.57, 0.6);
  return somar(x, parede(65), 0.62, 0.4); // a ponta toca o estádio logo depois da soltura
}

function ringout(): Sinal {
  let x = metal({ f0: 1800, tau: 0.12, dur: 0.75, semente: 72, estalo: 0.22, corpo: 0.35 });
  x = somar(x, whoosh(0.7, 800, 2600, 73, 1, 0.3), 0.05, 0.5);
  x = somar(x, parede(74), 0.18, 0.7);
  // rola no plástico fora do estádio, perdendo velocidade
  const rolar = filtrar(ruido(1.6, rng(75)), 'bp', 900, 0.8);
  return somar(x, envolver(rolar, (t) => 0.5 * Math.min(1, t / 0.1) * Math.exp(-t / 0.5) * (1 + 0.6 * Math.sin(2 * Math.PI * (28 - 12 * t) * t))), 0.45);
}

/** Perdeu o giro: a ponta raspa em círculos que alargam (oscilação cada vez mais lenta) e o bey deita com 3 toques. */
function parou(): Sinal {
  const dur = 1.6, raspa = filtrar(ruido(dur, rng(81)), 'bp', (t) => 2200 - 900 * t, 1.1);
  let x = envolver(raspa, (t) => 0.5 * (1 + Math.sin(2 * Math.PI * (9 * t - 2.2 * t * t))) * Math.min(1, t / 0.2) * Math.max(0, 1 - t / dur));
  [1.25, 1.42, 1.52].forEach((t, i) => { x = somar(x, parede(82 + i), t, 0.5 / (1 + i)); });
  return x;
}

/** Tombou: escorrega de lado, bate e chacoalha. */
function tombou(): Sinal {
  let x = envolver(filtrar(ruido(0.35, rng(91)), 'bp', 1800, 1), ad(0.05, 0.12));
  x = somar(x, quiques((a, i) => ganho(parede(92 + i), a), 4, 0.09, 0.6), 0.2);
  return x;
}

function mesa(anel: number): Sinal {
  let x = quiques((a, i) => madeira(a, 200 + i, anel), 7, 0.26, 0.62);
  // rola um pouco e para (o bey deita na mesa)
  const rolar = filtrar(ruido(0.7, rng(210)), 'bp', 700, 0.9);
  return somar(x, envolver(rolar, (t) => 0.18 * Math.exp(-t / 0.18) * (1 + Math.sin(2 * Math.PI * 22 * t))), 0.62);
}

function contagem(): Sinal {
  let x = novo(1.6);
  [0, 0.75, 1.5].forEach((t) => { x = somar(x, bipe(880, 0.14), t); });
  return x;
}

export function gerarA(id: string): Sinal {
  const c = CHOQUE[id];
  if (c) return id === 'choque_fortissimo' ? saturar(metal(c), 1.4) : metal(c); // o fortíssimo tem crista alta demais para o teto
  if (id.startsWith('giro_')) {
    const [, ponta, rpm] = id.split('_');
    return fecharLoop(giroRuido(rpmConstante(Number(rpm), 2.1), ponta as MaterialPonta, 300), 0.1);
  }
  switch (id) {
    case 'contagem_321': return contagem();
    case 'contagem_go': return somar(bipe(1760, 0.5), whoosh(0.6, 600, 5000, 11, 1, 0.8), 0, 0.4);
    case 'lancamento': return lancamento();
    case 'faisca': return crepitar(0.45, 220, 21);
    case 'borracha_leve': return borracha(190, 0.03, 0.22, 31);
    case 'borracha_forte': return borracha(140, 0.055, 0.35, 32, 1.4);
    case 'raspao_loop': {
      const r = banda(ruido(2.1, rng(41)), 1200, 6500);
      const aspereza = filtrar(ruido(2.1, rng(42)), 'lp', 90);
      return fecharLoop(r.map((v, i) => v * (0.6 + 4 * Math.abs(aspereza[i]!))), 0.1);
    }
    case 'parede': return parede(51);
    case 'ringout': return saturar(ringout(), 1.8);
    case 'parou': return parou();
    case 'tombou': return tombou();
    case 'mesa_madeira': return saturar(mesa(0.25), 2);
    case 'vitoria': return arpejoSinos([1047, 1319, 1568, 2093], 0.09, 0.25, 400);
  }
  throw new Error(`A: evento sem receita: ${id}`);
}

export const DIRECAO_A: Direcao = {
  letra: 'A', nome: 'Síntese procedural',
  resumo: 'Tudo sintetizado: choque metálico modal (10 modos inarmônicos, o tom cai e o anel cresce com a força), borracha abafada, '
    + 'sopros de ruído filtrado, giro de ruído (atrito da ponta + ar picotado) ligado ao rpm e à ponta, mesa de madeira por modos amortecidos.',
  gerar: gerarA,
  giroContinuo: (rpm, ponta, s) => giroRuido(rpm, ponta, s),
};
