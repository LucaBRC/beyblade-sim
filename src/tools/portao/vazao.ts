// claude---(infra-agentes)
// Vazão da física: ticks por segundo de máquina num duelo Pegasus × L-Drago (sementes 1–6, até 10 s
// de jogo cada). Piso de 10 mil ticks/s (plano física máxima): abaixo disso o radar e a calibração,
// que rodam milhares de partidas, ficam lentos demais. Com a CPU dividida o número cai: medir pela fila.

import type { Dados } from '../../content/carregar.ts';
import { criarBancada, rodarDuelo } from '../bancada/duelo.ts';

export const PISO_TICKS_POR_S = 10_000;
const PAR = ['storm-pegasus-105rf', 'meteo-l-drago-lw105lf'] as const;

export interface Vazao { readonly ticks: number; readonly segundos: number; readonly ticksPorS: number }

export function medirVazao(dados: Dados, sementes = 6, tetoSegundos = 10): Vazao {
  const banc = criarBancada(dados);
  rodarDuelo(banc, PAR[0], PAR[1], 99, { tetoSegundos: 1 }); // aquece o JIT e o cache dos specs
  let ticks = 0;
  const t0 = performance.now();
  for (let s = 1; s <= sementes; s++) {
    let n = 0;
    rodarDuelo(banc, PAR[0], PAR[1], s, { tetoSegundos, aoPasso: () => { n++; } });
    ticks += n;
  }
  const segundos = (performance.now() - t0) / 1000;
  return { ticks, segundos, ticksPorS: ticks / segundos };
}
