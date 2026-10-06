// claude---(selecao-c-padrao)
// A paleta da tela de seleção (`arcade.selecao.paleta`, data/arcade.ts). O layout C é a única tela (o dono aposentou a de antes em 06-10-2026), então
// não há mais o toggle `arcade.selecao.layoutC`: só se escolhe a paleta. Só a tela lê.
import { resolver } from './carregar.ts';
import type { Dados } from './carregar.ts';

export const CHAVE_PALETA_SELECAO = 'arcade.selecao.paleta';

/** A paleta do layout C (1 = neon ciano, 2 = brasa, 3 = galáxia), arredondada e presa em 1–3; sem o grupo em data/, a 1. */
export function paletaDoLayoutC(dados: Pick<Dados, 'arcade' | 'tuning'>): number {
  const g = dados.arcade?.selecao?.paleta;
  return g ? Math.min(3, Math.max(1, Math.round(resolver(g, CHAVE_PALETA_SELECAO, dados.tuning)))) : 1;
}
