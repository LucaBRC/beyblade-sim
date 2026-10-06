// claude---(calibrar-alvos)
// Alvos da calibração (Tarefa 12 do plano 1B). Cada um com fonte: as reais vêm da pesquisa; as de
// 'design' são escolhas de jogo (decisão dele em 02-10-2026: "um pouco arcade, com física BOA").
// Os comportamentos de fidelidade NÃO entram aqui: eles conferem a calibração, não a guiam.

import { ALVOS_PONTAS } from './alvos-pontas.ts'; // claude---(calibrar-pontas)

export type Medida =
  /** tempo até o fim do bey sozinho, lançamento normal, MEDIANA das sementes, s */ // claude---(calibrar-pontas)
  | 'tempoSolo'
  /** fração das sementes que terminaram em saiu ou tombou (o bey se eliminou sozinho), 0 a 1 */ // claude---(calibrar-pontas)
  | 'autoKO';

export interface Alvo {
  readonly bey: string;
  readonly medida: Medida;
  /** faixa aceita: perda 0 dentro; fora, (ln da razão até a borda)², ou PESO_AUTO_KO × taxa de auto-KO */ // claude---(calibrar-pontas)
  readonly min: number;
  readonly max: number;
  readonly fonte: string;
}

// claude---(calibrar-pontas) os alvos são por ponta (alvos-pontas.ts): os 4 de referência (Pegasus, L-Drago, Leone,
// Libra) medem rf, lf, wb e es, com a faixa da família de cada ponta.
export const ALVOS: readonly Alvo[] = ALVOS_PONTAS;

/** claude---(calibrar-pontas) perda = PESO_AUTO_KO × taxa de auto-KO. Com 1, 10% de auto-KO custa 0,10, o mesmo que errar
 *  o tempo em ~37% ((ln 1,37)² ≈ 0,10): o tombo pesa como um erro de tempo grande, mas não engole a faixa (era 2 POR
 *  semente: 1 tombo em 3 valia um tempo 4× fora). */
export const PESO_AUTO_KO = 1;
/** sementes de cada medida (lançamento normal, perturbado pela semente). claude---(calibrar-pontas) 10, pela medida
 *  do ruído (npm run calibrar:ruido, 6 beys × 20 sementes): com 10, a mediana fica a ±15% em ≥ 90% dos sorteios em
 *  todos os beys medidos, menos os que tombam em ~40% das sementes (Omega 85XF), em que a taxa de auto-KO é a medida. */
export const SEMENTES = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10] as const;
/** claude---(calibrador-centro) a 2ª amostra que confirma um candidato da busca por faixa: outras 10 sementes, mesmo tamanho (revisão total, M4) */
export const SEMENTES_CONFIRMACAO = [11, 12, 13, 14, 15, 16, 17, 18, 19, 20] as const;
/** teto do bey sozinho, s. claude---(calibrar-pontas) 480: a faixa da stamina vai a 380 s e não pode bater no teto */
export const TETO_SOLO = 480;
