// claude---(game-placar)
// Placar da saga Metal: o sim relata fatos; aqui se decide a rodada e a partida.

import type { Fato } from '../sim/comandos.ts';

export interface Regras {
  readonly pontosRingOut: number;
  readonly pontosSleepOut: number;
  readonly pontosParaVencer: number;
}

export type Finalizacao = 'ring-out' | 'sleep-out' | 'empate' | 'tempo'; // claude---(batalha-serie-relogio) 'tempo': o relógio da rodada acabou (src/game/relogio.ts)
export type Lado = 0 | 1;

export interface ResultadoRodada {
  /** corpo vencedor (0 ou 1); null no empate */
  readonly vencedor: Lado | null;
  readonly finalizacao: Finalizacao;
  readonly tick: number;
  readonly pontos: number;
}

export interface Placar {
  readonly pontos: readonly [number, number];
  readonly rodadas: readonly ResultadoRodada[];
  /** null enquanto a partida não acabou */
  readonly vencedor: Lado | null;
}

export const PLACAR_INICIAL: Placar = { pontos: [0, 0], rodadas: [], vencedor: null };

/** Resultado da rodada a partir dos fatos, ou null se ninguém foi eliminado ainda. */
export function resultadoDaRodada(fatos: readonly Fato[], regras: Regras): ResultadoRodada | null {
  // a primeira eliminação de cada corpo (saiu ou parou), pelo tick e não pela ordem do array
  const eliminacoes = new Map<number, { tick: number; finalizacao: Finalizacao }>();
  for (const f of fatos) {
    if (f.tipo !== 'saiu' && f.tipo !== 'parou') continue;
    const antes = eliminacoes.get(f.corpo);
    if (antes && antes.tick <= f.tick) continue;
    eliminacoes.set(f.corpo, { tick: f.tick, finalizacao: f.tipo === 'saiu' ? 'ring-out' : 'sleep-out' });
  }
  if (eliminacoes.size === 0) return null;
  const tick = Math.min(...[...eliminacoes.values()].map((e) => e.tick));
  const primeiros = [...eliminacoes].filter(([, e]) => e.tick === tick);
  const [primeiro] = primeiros;
  if (primeiros.length > 1 || !primeiro) return { vencedor: null, finalizacao: 'empate', tick, pontos: 0 };
  const [corpo, { finalizacao }] = primeiro;
  const pontos = finalizacao === 'ring-out' ? regras.pontosRingOut : regras.pontosSleepOut;
  return { vencedor: corpo === 0 ? 1 : 0, finalizacao, tick, pontos };
}

/** Soma a rodada ao placar; empate entra no registro mas não pontua. */
export function somarRodada(placar: Placar, rodada: ResultadoRodada, regras: Regras): Placar {
  if (placar.vencedor !== null) throw new Error('a partida já acabou: placar fechado');
  const pontos: [number, number] = [placar.pontos[0], placar.pontos[1]];
  if (rodada.vencedor !== null) pontos[rodada.vencedor] += rodada.pontos;
  const vencedor: Lado | null =
    pontos[0] >= regras.pontosParaVencer ? 0 : pontos[1] >= regras.pontosParaVencer ? 1 : null;
  return { pontos, rodadas: [...placar.rodadas, rodada], vencedor };
}
