// claude---(calibrar-alvos)
// Alvos da calibração (Tarefa 12 do plano 1B). Cada um com fonte: as reais vêm da pesquisa; as de
// 'design' são escolhas de jogo (decisão dele em 02-10-2026: "um pouco arcade, com física BOA").
// Os comportamentos de fidelidade NÃO entram aqui: eles conferem a calibração, não a guiam.

import { ALVOS_PONTAS } from './alvos-pontas.ts'; // claude---(calibrar-pontas)

export type Medida =
  /** tempo até o fim do bey sozinho, lançamento normal, média das sementes, s */
  | 'tempoSolo'
  /** quantas sementes terminaram em saiu ou tombou (o bey se eliminou sozinho) */
  | 'autoKO';

export interface Alvo {
  readonly bey: string;
  readonly medida: Medida;
  /** faixa aceita: perda 0 dentro; fora, (ln da razão até a borda)², ou PESO_AUTO_KO por semente */
  readonly min: number;
  readonly max: number;
  readonly fonte: string;
}

const PEGASUS = 'storm-pegasus-105rf', LDRAGO = 'meteo-l-drago-lw105lf', LEONE = 'rock-leone-145wb', LIBRA = 'flame-libra-t125es';

export const ALVOS: readonly Alvo[] = [ // claude---(calibrar-pontas) os 4 de referência primeiro, depois ALVOS_PONTAS (alvos-pontas.ts)
  { bey: PEGASUS, medida: 'tempoSolo', min: 20, max: 69, fonte: 'fórum 20–25 s; outra fonte 1:09 (acervo/medicao-video-audio/RELATORIO.md)' },
  { bey: LEONE, medida: 'tempoSolo', min: 150, max: 300, fonte: 'Rock Leone DF145WB ≈ 250 s, confiança baixa (pesquisa-codex/comportamento-e-placares.md)' },
  { bey: LDRAGO, medida: 'tempoSolo', min: 20, max: 69, fonte: 'design: ataque de ponta plana, como o Pegasus' },
  { bey: LIBRA, medida: 'tempoSolo', min: 60, max: 200, fonte: 'design: stamina, mas a ES é fraca (Beywiki: "muito decepcionante")' },
  ...[PEGASUS, LDRAGO, LEONE, LIBRA].map((bey) => ({
    bey, medida: 'autoKO' as const, min: 0, max: 0, fonte: 'design: arcade, sozinho no lançamento normal o bey não se elimina',
  })),
  ...ALVOS_PONTAS,
];

/** perda de cada semente em que o bey se eliminou sozinho */
export const PESO_AUTO_KO = 2;
/** sementes de cada medida (lançamento normal, perturbado pela semente) */
export const SEMENTES = [1, 2, 3] as const;
/** teto do bey sozinho, s */
export const TETO_SOLO = 400;
