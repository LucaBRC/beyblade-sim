// claude---(leva-lancador-cenario)
// Os dois toggles de tela do lançador 3D e do cenário (`arcade.lancador3d.ligado` e `arcade.cenario.escolha`, data/arcade.ts). Só a tela lê: sem o grupo em
// data/, desligados.
// Lançador: 0/1, ligado a partir de 0,5 (como os outros toggles). Cenário: 0 = nenhum, 1 a 7 = o cenário (src/tools/visao/cenario/lista.ts).
import { resolver } from './carregar.ts';
import type { Dados } from './carregar.ts';

export const CHAVE_LANCADOR_3D = 'arcade.lancador3d.ligado';
export const CHAVE_CENARIO = 'arcade.cenario.escolha';

export function lancador3dLigado(dados: Pick<Dados, 'arcade' | 'tuning'>): boolean {
  const g = dados.arcade?.lancador3d?.ligado;
  return g ? resolver(g, CHAVE_LANCADOR_3D, dados.tuning) >= 0.5 : false;
}

/** O número do cenário escolhido (0 = nenhum), arredondado para o inteiro mais perto. */
export function cenarioEscolhido(dados: Pick<Dados, 'arcade' | 'tuning'>): number {
  const g = dados.arcade?.cenario?.escolha;
  return g ? Math.round(resolver(g, CHAVE_CENARIO, dados.tuning)) : 0;
}
