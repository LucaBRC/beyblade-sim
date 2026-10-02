// claude---(infra-agentes)
// Vazão da física: ticks por segundo de máquina num duelo Pegasus × L-Drago (sementes 1–6, até 10 s
// de jogo cada). Piso de 10 mil ticks/s (plano física máxima): abaixo disso o radar e a calibração,
// que rodam milhares de partidas, ficam lentos demais. Conta por segundo de CPU do próprio processo
// (process.cpuUsage), não de relógio: com 9 agentes dividindo a máquina, o relógio dava metade.

import type { Dados } from '../../content/carregar.ts';
import { criarBancada, rodarDuelo } from '../bancada/duelo.ts';

export const PISO_TICKS_POR_S = 10_000;
const PAR = ['storm-pegasus-105rf', 'meteo-l-drago-lw105lf'] as const;

export interface Vazao { readonly ticks: number; readonly segundosCpu: number; readonly segundosRelogio: number; readonly ticksPorS: number }

export function medirVazao(dados: Dados, sementes = 6, tetoSegundos = 10): Vazao {
  const banc = criarBancada(dados);
  rodarDuelo(banc, PAR[0], PAR[1], 99, { tetoSegundos: 1 }); // aquece o JIT e o cache dos specs
  let ticks = 0;
  const t0 = performance.now(), cpu0 = process.cpuUsage();
  for (let s = 1; s <= sementes; s++) {
    let n = 0;
    rodarDuelo(banc, PAR[0], PAR[1], s, { tetoSegundos, aoPasso: () => { n++; } });
    ticks += n;
  }
  const cpu = process.cpuUsage(cpu0), segundosCpu = (cpu.user + cpu.system) / 1e6;
  return { ticks, segundosCpu, segundosRelogio: (performance.now() - t0) / 1000, ticksPorS: ticks / segundosCpu };
}
