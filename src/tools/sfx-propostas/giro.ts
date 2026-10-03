// claude---(sfx-novo)
// Giro contínuo baseado em RUÍDO, não em tom: o zumbido tonal antigo (harmônicos da passagem de lâmina) foi
// cortado pelo dono por soar "como zumbido, não como giro". Aqui o som é:
// - o atrito da ponta: ruído numa banda que sobe com o rpm (borracha grave e abafada, plástico no meio, metal chiado);
// - o ar cortado pela roda: ruído grave picotado na passagem de 3 lâminas (textura de "whirr", sem altura definida);
// - o desbalanceio na rotação e uma oscilação lenta (precessão), que cresce quando o bey perde giro;
// - o grão de stick-slip: cliques de Poisson com taxa proporcional ao rpm (só plástico e metal).
// O nível sai quase plano no rpm; quem dá o volume pelo rpm é `alvoGiro` (eventos.ts).

import { entre, filtrar, rng, type Sinal } from './dsp.ts';
import type { MaterialPonta } from './eventos.ts';
import { TAXA } from './wav.ts';

interface Timbre { fc: (rpm: number) => number; q: number; atrito: number; ar: number; grao: number }

const TIMBRE: Record<MaterialPonta, Timbre> = {
  plastico: { fc: (r) => 1400 + 0.45 * r, q: 0.9, atrito: 1, ar: 0.6, grao: 0.25 },
  borracha: { fc: (r) => 300 + 0.12 * r, q: 0.7, atrito: 1.3, ar: 0.5, grao: 0 },
  metal: { fc: (r) => 2800 + 0.8 * r, q: 1.3, atrito: 0.8, ar: 0.5, grao: 0.45 },
};

/** `anime` reforça o picote do ar e põe um ronco grave (a "aura" do giro do anime). */
export function giroRuido(rpm: Float32Array, ponta: MaterialPonta, semente: number, anime = false): Sinal {
  const p = rng(semente), n = rpm.length, tb = TIMBRE[ponta];
  const branco = new Float32Array(n), branco2 = new Float32Array(n), grao = new Float32Array(n);
  for (let i = 0; i < n; i++) { branco[i] = 2 * entre(p, 0, 1) - 1; branco2[i] = 2 * entre(p, 0, 1) - 1; }
  const r = (t: number) => rpm[Math.min(n - 1, Math.round(t * TAXA))]!;
  const atrito = filtrar(branco, 'bp', (t) => tb.fc(r(t)), tb.q);
  const ar = filtrar(branco2, 'lp', (t) => 350 + 0.18 * r(t));
  const ronco = anime ? filtrar(filtrar(branco2, 'lp', 160), 'lp', 160) : null;
  // grão de stick-slip
  if (tb.grao > 0) {
    for (let i = 0; i < n; i++) if (entre(p, 0, 1) < (rpm[i]! / 60) * 0.8 / TAXA) grao[i] = (2 * entre(p, 0, 1) - 1) * 6;
  }
  const graoF = tb.grao > 0 ? filtrar(filtrar(grao, 'hp', 3000), 'lp', 11000) : grao;
  const out = new Float32Array(n);
  let fase = entre(p, 0, 6.28), faseW = entre(p, 0, 6.28);
  for (let i = 0; i < n; i++) {
    const rp = rpm[i]!, fr = rp / 60, lento = Math.max(0, 1 - rp / 8000);
    fase += (2 * Math.PI * fr) / TAXA;
    faseW += (2 * Math.PI * (0.8 + 1.6 * lento)) / TAXA;
    const desb = 1 + 0.18 * Math.sin(fase) + 0.08 * Math.sin(2 * fase + 1.1);
    const prec = 1 + (0.08 + 0.45 * lento) * Math.sin(faseW);
    const picote = 1 + (anime ? 0.6 : 0.35) * Math.sin(3 * fase);
    let v = tb.atrito * atrito[i]! * desb * prec + tb.ar * ar[i]! * picote * 1.6 + tb.grao * graoF[i]!;
    if (ronco) v += 3 * ronco[i]! * (1 + 0.5 * Math.sin(fase / 2)) * (0.4 + 0.6 * rp / 8000);
    out[i] = rp > 30 ? v : 0;
  }
  return filtrar(out, 'hp', 30); // o ronco e o desbalanceio não podem deixar energia subsônica
}

/** rpm constante por `s` segundos (os loops da página de audição). */
export const rpmConstante = (rpm: number, s: number) => new Float32Array(Math.round(s * TAXA)).fill(rpm);
