// claude---(sfx-novo)
// Direção B: camadas e processamento dos 25 sons de hoje (os do jogo de 3DS e os procedurais do acervo).
// Cada som passa por corte do silêncio, EQ, realce de transiente e variação de pitch/ganho por semente, para
// as repetições não soarem iguais. Nada é sintetizado do zero, exceto o que não existe nos 25 (montado por camadas).

import { aparar, dbParaLin, entre, fecharLoop, filtrar, ganho, novo, rng, somar, saturar, type Sinal } from './dsp.ts';
import { somDoAcervo as som } from './acervo.ts';
import { TAXA, lerEm, reamostrar } from './wav.ts';
import { quiques } from './receitas.ts';
import type { Direcao, MaterialPonta } from './eventos.ts';

/** Toca `x` com outro pitch (fator > 1 = mais agudo e mais curto), como o playbackRate. */
const pitch = (x: Sinal, f: number) => reamostrar(x, TAXA, TAXA, f);

/** Realce de transiente: soma a diferença entre envoltória rápida e lenta (só nos primeiros ms do ataque). */
function transiente(x: Sinal, quanto: number): Sinal {
  const y = x.slice();
  let rap = 0, len = 0;
  const kr = Math.exp(-1 / (0.0008 * TAXA)), kl = Math.exp(-1 / (0.02 * TAXA));
  for (let i = 0; i < x.length; i++) {
    const a = Math.abs(x[i]!);
    rap = Math.max(a, rap * kr); len = len * kl + a * (1 - kl);
    const g = 1 + quanto * Math.max(0, rap - len) / (rap + 1e-6);
    y[i] = x[i]! * g;
  }
  return y;
}

/** O EQ comum dos choques: corta o grave embolado, tira caixa em 450 Hz e abre a presença. */
const eqChoque = (x: Sinal) => filtrar(filtrar(filtrar(x, 'hp', 140), 'pico', 450, 1.2, -3), 'agudos', 4500, 0.7, 3);

/** Camada: som do jogo + procedural, cortados, com a variação da semente (pitch ±4%, ganho ±1,5 dB). */
function camada(nomes: readonly string[], semente: number, ganhos: readonly number[], grave = 0): Sinal {
  const p = rng(semente);
  let x = novo(0.05);
  nomes.forEach((n, i) => {
    const v = pitch(aparar(som(n)), entre(p, 0.96, 1.04));
    x = somar(x, v, 0, (ganhos[i] ?? 1) * dbParaLin(entre(p, -1.5, 1.5)));
  });
  // corpo grave: a mesma camada 5 semitons abaixo, passa-baixa, −10 dB (peso para forte e fortíssimo)
  if (grave > 0) x = somar(x, filtrar(pitch(x, 0.75), 'lp', 1200), 0, grave);
  return transiente(eqChoque(x), 1.5);
}

/** Giro: o loop de rolagem do jogo reamostrado pelo rpm (alto acima de 5000) e o EQ da ponta. */
function giroB(rpm: Float32Array, ponta: MaterialPonta, semente: number): Sinal {
  const alto = som('bey_rolling_high_loop'), baixo = som('bey_rolling_loop');
  const out = new Float32Array(rpm.length);
  let fa = entre(rng(semente), 0, alto.length), fb = 0;
  for (let i = 0; i < out.length; i++) {
    const r = rpm[i]!, w = Math.min(1, Math.max(0, (r - 3500) / 3000));
    fa = (fa + r / 7000) % alto.length; fb = (fb + r / 4000) % baixo.length;
    out[i] = r > 30 ? w * lerEm(alto, fa, true) + (1 - w) * lerEm(baixo, fb, true) : 0; // fase fracionária, sem serrilhado
  }
  if (ponta === 'borracha') return filtrar(filtrar(out, 'lp', 1400), 'graves', 250, 0.7, 4);
  if (ponta === 'metal') return filtrar(filtrar(out, 'hp', 400), 'agudos', 3500, 0.7, 6);
  return out;
}

/** Mesa: a batida na parede do jogo, mais grave e abafada (madeira), em quiques. */
function mesaB(): Sinal {
  const base = filtrar(filtrar(pitch(aparar(som('bey_hit_wall')), 0.8), 'lp', 2600), 'pico', 380, 1, 5);
  const anel = filtrar(aparar(som('bey_hit_mm_soft')), 'hp', 1500);
  return saturar(quiques((a, i) => ganho(somar(pitch(base, 1 + 0.03 * i), anel, 0, 0.3), a), 7, 0.26, 0.62), 2);
}

export function gerarB(id: string): Sinal {
  if (id.startsWith('giro_')) {
    const [, ponta, rpm] = id.split('_');
    return fecharLoop(giroB(new Float32Array(Math.round(2.1 * TAXA)).fill(Number(rpm)), ponta as MaterialPonta, 1), 0.1);
  }
  switch (id) {
    case 'contagem_321': return aparar(som('sy_count321'));
    case 'contagem_go': return filtrar(aparar(som('sy_count0', 0)), 'hp', 60);
    case 'lancamento': return somar(aparar(som('lancamento')), filtrar(aparar(som('bey_shoot')), 'hp', 200), 0.5, 0.8);
    case 'choque_leve': return camada(['bey_hit_mm_soft', 'impacto_leve'], 1, [1, 0.7]);
    case 'choque_medio_1': return camada(['bey_hit_mm_mid', 'impacto_medio_1'], 2, [1, 0.7]);
    case 'choque_medio_2': return camada(['bey_hit_mm_mid', 'impacto_medio_2'], 3, [1, 0.7]);
    case 'choque_medio_3': return camada(['bey_hit_mm_mid', 'impacto_medio_3'], 4, [1, 0.7]);
    case 'choque_forte': return camada(['bey_hit_mm_hard', 'impacto_forte'], 5, [1, 0.8], 0.3);
    case 'choque_fortissimo': return saturar(camada(['bey_hit_mm_hard', 'impacto_fortissimo', 'faisca'], 6, [1, 0.9, 0.4], 0.45), 1.6);
    case 'faisca': return saturar(filtrar(aparar(som('faisca')), 'hp', 3000), 2);
    case 'borracha_leve': return camada(['borracha_leve', 'bey_hit_mm_soft'], 7, [1, 0.25]);
    case 'borracha_forte': return saturar(filtrar(camada(['borracha_forte', 'bey_hit_mm_mid'], 8, [1, 0.25], 0.3), 'lp', 3500), 3);
    case 'raspao_loop': return filtrar(filtrar(som('raspao_plastico_loop'), 'hp', 900), 'pico', 3200, 1, 2);
    case 'parede': return saturar(transiente(filtrar(aparar(som('bey_hit_wall')), 'graves', 200, 0.7, 3), 1), 2.5);
    case 'ringout': return somar(aparar(som('bey_out_long')), aparar(som('ringout')), 0, 0.6);
    case 'parou': return filtrar(aparar(som('bey_stop')), 'hp', 120);
    case 'tombou': return filtrar(aparar(som('mg_action_bey_fall')), 'hp', 120);
    case 'mesa_madeira': return mesaB();
    case 'vitoria': {
      // não há stinger nos 25: "ding-ding-DING" com o impacto leve afinado numa tríade maior + faísca
      let x = novo(0.1);
      [1, 1.26, 1.5, 2].forEach((f, i) => { x = somar(x, pitch(aparar(som('impacto_leve')), f * 0.8), i * 0.1, 1 + 0.3 * i); });
      return somar(x, aparar(som('faisca')), 0.3, 0.4);
    }
  }
  throw new Error(`B: evento sem receita: ${id}`);
}

export const DIRECAO_B: Direcao = {
  letra: 'B', nome: 'Camadas dos 25 sons de hoje',
  resumo: 'Parte dos sons atuais (jogo de 3DS + procedurais do acervo): corte do silêncio, EQ (−140 Hz, −3 dB em 450 Hz, +3 dB de presença), '
    + 'realce de transiente, camada grave 5 semitons abaixo nos fortes e variação de pitch (±4%) e ganho (±1,5 dB) por semente. '
    + 'Giro = loop de rolagem do jogo reamostrado pelo rpm, com EQ por ponta. Mesa e stinger montados por camadas.',
  gerar: gerarB,
  giroContinuo: giroB,
};
