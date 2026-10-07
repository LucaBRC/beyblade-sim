// claude---(sfx-bonitos)
// A chave do banco de sons da batalha (`arcade.som.banco`, data/arcade.ts): 0 = os sons de hoje (padrão), 1 = o banco CC0 da Kenney
// (public/sfx/cc0/, gerado por `npm run sfx`). Só o som lê; sem o grupo em data/, vale o 0. A chave mora aqui para o catálogo a marcar como usada.
import { resolver } from './carregar.ts';
import type { Dados } from './carregar.ts';

export const CHAVE_BANCO_SOM = 'arcade.som.banco';

/** O banco escolhido (0 = os de hoje, 1 = o CC0), arredondado para o inteiro mais perto. */
export function bancoSomEscolhido(dados: Pick<Dados, 'arcade' | 'tuning'>): number {
  const g = dados.arcade?.som?.banco;
  return g ? Math.round(resolver(g, CHAVE_BANCO_SOM, dados.tuning)) : 0;
}
