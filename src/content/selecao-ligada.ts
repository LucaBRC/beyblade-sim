// claude---(selecao-c-padrao)
// A paleta da tela de seleção (`arcade.selecao.paleta`, data/arcade.ts). O layout C é a única tela (o dono aposentou a de antes em 06-10-2026), então
// não há mais o toggle `arcade.selecao.layoutC`: só se escolhe a paleta. Só a tela lê.
import { resolver } from './carregar.ts';
import type { Dados } from './carregar.ts';

export const CHAVE_PALETA_SELECAO = 'arcade.selecao.paleta';
export const CHAVE_COMPARACAO_3D = 'arcade.selecao.comparacao3d'; // claude---(comparacao-3d)
export const CHAVE_VARIACOES = 'arcade.selecao.variacoes'; // claude---(variacoes-grade)

/** A paleta do layout C (1 = neon ciano, 2 = brasa, 3 = galáxia), arredondada e presa em 1–3; sem o grupo em data/, a 1. */
export function paletaDoLayoutC(dados: Pick<Dados, 'arcade' | 'tuning'>): number {
  const g = dados.arcade?.selecao?.paleta;
  return g ? Math.min(3, Math.max(1, Math.round(resolver(g, CHAVE_PALETA_SELECAO, dados.tuning)))) : 1;
}

/** claude---(comparacao-3d) A comparação do Tab em vista 3D de lado (toggle 0/1, ligado a partir de 0,5); sem o grupo em data/, desligada. Só a tela lê. */
export function comparacao3dLigada(dados: Pick<Dados, 'arcade' | 'tuning'>): boolean {
  const g = dados.arcade?.selecao?.comparacao3d;
  return g ? resolver(g, CHAVE_COMPARACAO_3D, dados.tuning) >= 0.5 : false;
}

/** claude---(variacoes-grade) As variações na grade: true = agrupadas por besta (o dropdown, valor 1); false = soltas (0, o padrão). Só a tela lê. */
export function variacoesAgrupadas(dados: Pick<Dados, 'arcade' | 'tuning'>): boolean {
  const g = dados.arcade?.selecao?.variacoes;
  return g ? resolver(g, CHAVE_VARIACOES, dados.tuning) >= 0.5 : false;
}
