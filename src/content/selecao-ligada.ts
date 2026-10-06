// claude---(selecao-c)
// O toggle do layout C da tela de seleção (`arcade.selecao.layoutC`, data/arcade.ts): 0/1, ligado a partir de 0,5 (como os outros toggles).
// Só a tela lê; sem o grupo em data/, desligado.
import { resolver } from './carregar.ts';
import type { Dados } from './carregar.ts';

export const CHAVE_SELECAO_C = 'arcade.selecao.layoutC';

export function selecaoCLigada(dados: Pick<Dados, 'arcade' | 'tuning'>): boolean {
  const g = dados.arcade?.selecao?.layoutC;
  return g ? resolver(g, CHAVE_SELECAO_C, dados.tuning) >= 0.5 : false;
}

export const CHAVE_PALETA_SELECAO = 'arcade.selecao.paleta';

/** A paleta do layout C (1 = neon ciano, 2 = brasa, 3 = galáxia), arredondada e presa em 1–3; sem o grupo em data/, a 1. */
export function paletaDoLayoutC(dados: Pick<Dados, 'arcade' | 'tuning'>): number {
  const g = dados.arcade?.selecao?.paleta;
  return g ? Math.min(3, Math.max(1, Math.round(resolver(g, CHAVE_PALETA_SELECAO, dados.tuning)))) : 1;
}
