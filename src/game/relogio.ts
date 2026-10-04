// claude---(batalha-serie-relogio)
// F2, o relógio da rodada: a rodada tem tempo máximo; acabado o tempo, vence a maior barra de giro (ω ÷ ω do começo) com folga,
// senão empate (a rodada se repete). Puro: os giros chegam como números (o `game` não importa o sim). O relógio só encerra a
// LEITURA da rodada; o sim não muda (hash e replays iguais). Fonte: docs/agentes/nuvem/arcade-batalha-resultado.md §3 (F2).
import type { ResultadoRodada } from './placar.ts';

export interface RegrasRelogio {
  /** tempo máximo da rodada, s (> 0) */
  readonly tempoMaxS: number;
  /** diferença mínima entre as barras para dar vitória (fração do giro do começo; 0,03 = 3 pontos) */
  readonly folgaGiro: number;
  /** pontos da vitória pelo relógio (o documento: 1) */
  readonly pontosTempo?: number;
}

/** Tick em que o relógio dispara (inteiro, para não depender de aritmética de ponto flutuante a cada tick). */
export const tickDoRelogio = (tempoMaxS: number, dt: number): number => Math.round(tempoMaxS / dt);

/** A barra de giro de um lado: |ω| ÷ |ω do começo|; 0 se o giro do começo não foi lido. */
export const barraDeGiro = (omega: number, omega0: number): number => (omega0 !== 0 ? Math.abs(omega) / Math.abs(omega0) : 0);

/** O desempate do relógio: quem tem a maior barra com folga ≥ `folgaGiro` vence; senão empate. `tick` é o do disparo. */
export function desempatePeloRelogio(tick: number, barras: readonly [number, number], r: RegrasRelogio): ResultadoRodada {
  const d = barras[0] - barras[1];
  if (Math.abs(d) < r.folgaGiro) return { vencedor: null, finalizacao: 'tempo', tick, pontos: 0 };
  return { vencedor: d > 0 ? 0 : 1, finalizacao: 'tempo', tick, pontos: r.pontosTempo ?? 1 };
}
