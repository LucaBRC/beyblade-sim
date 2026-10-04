// claude---(lancamento-forca)
// A força de lançamento que a CPU escolhe (1ª fatia do formato F4, docs/agentes/nuvem/arcade-batalha-resultado.md §3): pelo estilo do bey e pelo
// nível da CPU. Ataque puxa forte (quer o choque rápido); stamina puxa mais fraco (gasta menos giro e fica no centro, onde não sai da arena);
// defesa e equilíbrio ficam no meio. O nível 1 (fácil) erra mais e puxa um pouco abaixo; o 3 (difícil) quase acerta o ponto do estilo.
// O nível 0 (a CPU "de sempre") escolhe como a média (2). Puro, só + − × ÷ (regra 7); o sorteio vem de fora (PRNG da rodada).

/** onde cada estilo quer a força, na faixa (0 = a mais fraca, 1 = a mais forte) */
export const PONTO_DO_ESTILO: Readonly<Record<string, number>> = { ataque: 1, equilibrio: 0.8, defesa: 0.6, stamina: 0.35 };

/** meia-largura do erro sorteado, fração da faixa, por nível (índice 0 não usado) */
const ERRO_DO_NIVEL: readonly number[] = [0, 0.35, 0.2, 0.06];
/** o nível 1 puxa um pouco abaixo do ponto do estilo (fração da faixa) */
const VIES_FACIL = 0.1;

/**
 * A força da CPU, fração do giro máximo, dentro de [min, max].
 * `estilo`: o tipo do bey (ataque, defesa, stamina, equilibrio; outro valor vale equilíbrio). `nivel`: 0 a 3. `sorteio`: 0 a 1.
 */
export function forcaDaCpu(estilo: string, nivel: number, min: number, max: number, sorteio: number): number {
  const n = nivel < 0.5 ? 2 : Math.min(3, Math.round(nivel));
  const alvo = PONTO_DO_ESTILO[estilo] ?? PONTO_DO_ESTILO.equilibrio!;
  const ponto = alvo + ERRO_DO_NIVEL[n]! * (2 * sorteio - 1) - (n === 1 ? VIES_FACIL : 0);
  return min + (max - min) * Math.min(1, Math.max(0, ponto));
}
