// claude---(content-compilar-materiais)
// Tabela de contato por par de materiais: resolve cada faixa de data/fisica.ts (com o tuning).
import type { ChavePar, TabelaMateriais } from '../sim/materiais.ts';
import { resolver } from './carregar.ts';
import type { Dados } from './carregar.ts';

/** Chave do tuning: fisica.materiais.<par>.atrito | fisica.materiais.<par>.restituicao. */
export function compilarMateriais(dados: Dados): TabelaMateriais {
  const fisica = dados.fisica;
  if (!fisica) throw new Error('data/fisica.ts ausente ou inválido (ver Dados.erros)');
  const chaves = Object.keys(fisica.materiais) as ChavePar[];
  const tabela = Object.fromEntries(chaves.map((par) => {
    const { atrito, restituicao } = fisica.materiais[par];
    return [par, {
      atrito: resolver(atrito, `fisica.materiais.${par}.atrito`, dados.tuning),
      restituicao: resolver(restituicao, `fisica.materiais.${par}.restituicao`, dados.tuning),
    }];
  }));
  return tabela as TabelaMateriais;
}
