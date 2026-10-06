// claude---(a2-ganchos)
// Quem monta a partida: o mundo do sim com as regras de jogo registradas nos ganchos dele (src/sim/ganchos.ts). `arcade` (parcial de
// RegrasArcade, arcade.ts) liga a camada arcade; a crista que segura liga com `arena.cristaSegura`. Sem `arcade` (SEM_ARCADE) e sem
// crista, nada age e o hash é o da física pura. O mundo ganha `arcade` e `estadoArcade` (lidos pela batalha, pelo controlador e pelos
// diagnósticos). Os ganchos leem `arcade` a cada tick: reatribuir `mundo.arcade` (diagnósticos) vale no tick seguinte.
import { criarMundo, type Mundo, type OpcoesMundo } from '../sim/mundo.ts';
import { regrasArcade, type RegrasArcade } from './arcade.ts';
import { novoEstadoArcade, type EstadoArcade } from './arcade-jogo.ts';
import { ganchosDeJogo } from './ganchos-jogo.ts';

export interface MundoDeJogo extends Mundo {
  /** SEM_ARCADE = a física pura; com regras, entra no hash */
  readonly arcade: RegrasArcade;
  /** 1º choque, giro de lançamento, dano da sequência, janelas dos golpes (arcade-jogo.ts) */
  readonly estadoArcade: EstadoArcade;
}

export type OpcoesMundoDeJogo = Omit<OpcoesMundo, 'ganchos' | 'arcade'> & {
  /** padrão: sem regras */
  readonly arcade?: Partial<RegrasArcade>;
};

export function criarMundoDeJogo(opcoes: OpcoesMundoDeJogo): MundoDeJogo {
  const { arcade, ...resto } = opcoes;
  const estado = { arcade: regrasArcade(arcade), estadoArcade: novoEstadoArcade(opcoes.beys.length) };
  return criarMundo({ ...resto, ganchos: (m) => ganchosDeJogo(Object.assign(m, estado)) }) as MundoDeJogo;
}
