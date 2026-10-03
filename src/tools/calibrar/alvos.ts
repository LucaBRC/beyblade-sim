// claude---(calibrar-alvos)
// Alvos da calibração (Tarefa 12 do plano 1B). Cada um com fonte: as reais vêm da pesquisa; as de
// 'design' são escolhas de jogo (decisão dele em 02-10-2026: "um pouco arcade, com física BOA").
// Os comportamentos de fidelidade NÃO entram aqui: eles conferem a calibração, não a guiam.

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
// claude---(calibrar-pontas)
const SAGITTARIO = 'flame-sagittario-c145s', BULL = 'dark-bull-h145sd', EAGLE = 'earth-eagle-145wd';
const GALAXY = 'galaxy-pegasus-w105r2f', WOLF = 'dark-wolf-df145fs', UNICORNO = 'ray-unicorno-d125cs';

export const ALVOS: readonly Alvo[] = [
  { bey: PEGASUS, medida: 'tempoSolo', min: 20, max: 69, fonte: 'fórum 20–25 s; outra fonte 1:09 (acervo/medicao-video-audio/RELATORIO.md)' },
  { bey: LEONE, medida: 'tempoSolo', min: 150, max: 300, fonte: 'Rock Leone DF145WB ≈ 250 s, confiança baixa (pesquisa-codex/comportamento-e-placares.md)' },
  { bey: LDRAGO, medida: 'tempoSolo', min: 20, max: 69, fonte: 'design: ataque de ponta plana, como o Pegasus' },
  { bey: LIBRA, medida: 'tempoSolo', min: 60, max: 200, fonte: 'design: stamina, mas a ES é fraca (Beywiki: "muito decepcionante")' },
  // claude---(calibrar-pontas) física v1.0.1: as 6 pontas que estavam no meio da faixa. Tempos reais do WBO (fórum lido);
  // o que vem do Fandom/Beywiki veio só pelo resumo da busca (as páginas deram 402/recusaram a conexão) e está marcado assim.
  { bey: SAGITTARIO, medida: 'tempoSolo', min: 100, max: 200, fonte: 'WBO, Sagittario de fábrica 2:30 (https://worldbeyblade.org/Thread-Flame-Sagittario-C145S-Test, Mobile V-Force, lançador leve) e 2:30 (https://worldbeyblade.org/Thread-flame-sagittario-spin-times); tratadas como uma fonte' },
  { bey: BULL, medida: 'tempoSolo', min: 100, max: 200, fonte: 'WBO, Dark Bull de fábrica 2:22 (https://worldbeyblade.org/Thread-Dark-bull-testing-results, mesmo arranjo do teste da Sagittario)' },
  { bey: EAGLE, medida: 'tempoSolo', min: 150, max: 300, fonte: 'Earth Eagle sem medida; WD no WBO: 2:42 em MF L-Drago 100 (https://worldbeyblade.org/Thread-Whats-best-for-stamina-SD-OR-WD-LETS-END-THIS-ONCE-AND-FOR-ALL), Twisted Tempo 145WD 4:48 (https://worldbeyblade.org/Thread-MFB-Solo-Spin-Time-Thread?page=9)' },
  { bey: GALAXY, medida: 'tempoSolo', min: 20, max: 50, fonte: 'design: ataque; a R2F tem menos stamina que a RF (https://worldbeyblade.org/Thread-The-misconception-of-RF-vs-R2F-and-the-competitive-potential-of-LRF; Fandom via resumo da busca); a borda de baixo do Pegasus (20 s)' },
  { bey: WOLF, medida: 'tempoSolo', min: 100, max: 200, fonte: 'design: equilíbrio; de pé a FS gira na ponta afiada do centro, como a S (Fandom via resumo da busca: stamina 3/10); sem medida, a faixa da Sagittario' },
  { bey: UNICORNO, medida: 'tempoSolo', min: 50, max: 150, fonte: 'design: ataque que de pé gira na ponta afiada da CS e, inclinado, anda como RF (Fandom via resumo da busca); Beywiki via resumo da busca: a CS é escolhida pelo ganho de stamina' },
  ...[PEGASUS, LDRAGO, LEONE, LIBRA, SAGITTARIO, BULL, EAGLE, GALAXY, WOLF, UNICORNO].map((bey) => ({
    bey, medida: 'autoKO' as const, min: 0, max: 0, fonte: 'design: arcade, sozinho no lançamento normal o bey não se elimina',
  })),
];

/** perda de cada semente em que o bey se eliminou sozinho */
export const PESO_AUTO_KO = 2;
/** sementes de cada medida (lançamento normal, perturbado pela semente) */
export const SEMENTES = [1, 2, 3] as const;
/** teto do bey sozinho, s */
export const TETO_SOLO = 400;
