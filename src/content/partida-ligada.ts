// claude---(batalha-serie-relogio)
// Os toggles da partida ao vivo (`arcade.partida.*`, data/arcade.ts): série (0/1, ligada a partir de 0,5) e relógio da rodada
// (`relogioS` em s; 0 = sem relógio). Só a tela e o placar leem; nada da física nem do hash. Sem o grupo em data/, tudo desligado.
import { resolver } from './carregar.ts';
import type { Dados } from './carregar.ts';

export const CHAVE_SERIE = 'arcade.partida.serie';
export const CHAVE_RELOGIO = 'arcade.partida.relogioS';
export const CHAVE_FOLGA = 'arcade.partida.folgaGiro';

type DadosPartida = Pick<Dados, 'arcade' | 'tuning'>;

export function serieLigada(dados: DadosPartida): boolean {
  const g = dados.arcade?.partida?.serie;
  return g ? resolver(g, CHAVE_SERIE, dados.tuning) >= 0.5 : false;
}

export interface RelogioDaPartida {
  /** tempo máximo da rodada, s */
  readonly tempoMaxS: number;
  /** diferença mínima entre as barras de giro para dar vitória (fração do giro do começo) */
  readonly folgaGiro: number;
}

/** O relógio da rodada, ou null quando está desligado (relogioS = 0) ou sem o grupo em data/. */
export function relogioDaPartida(dados: DadosPartida): RelogioDaPartida | null {
  const p = dados.arcade?.partida;
  if (!p) return null;
  const tempoMaxS = resolver(p.relogioS, CHAVE_RELOGIO, dados.tuning);
  const folgaGiro = resolver(p.folgaGiro, CHAVE_FOLGA, dados.tuning); // resolvida sempre: com o relógio desligado a chave ainda conta como usada no catálogo
  return tempoMaxS > 0 ? { tempoMaxS, folgaGiro } : null;
}

/** Resolve as 3 chaves (o catálogo as marca como usadas); devolve a série. */
export function partidaLigada(dados: DadosPartida): boolean { relogioDaPartida(dados); return serieLigada(dados); }
