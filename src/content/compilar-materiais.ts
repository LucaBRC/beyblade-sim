// claude---(content-compilar-materiais)
// Tabela de contato por par de materiais: resolve cada faixa de data/fisica.ts (com o tuning).
import type { ChavePar, ParContato, TabelaMateriais } from '../sim/materiais.ts';
import type { ParMaterial } from './tipos.ts';
import { resolver } from './carregar.ts';
import type { Dados } from './carregar.ts';

// claude---(restituicao-velocidade) usado também pelo contato do estádio (compilar-arena)
/** Resolve um par de dado: atrito, restituição e, se houver, escoamento (chave `<base>.<campo>`). */
export function compilarPar(p: ParMaterial, base: string, tuning: Record<string, number>): ParContato {
  const par = { atrito: resolver(p.atrito, `${base}.atrito`, tuning), restituicao: resolver(p.restituicao, `${base}.restituicao`, tuning) };
  return p.escoamento === undefined ? par : { ...par, escoamento: resolver(p.escoamento, `${base}.escoamento`, tuning) };
}

/** Chave do tuning: fisica.materiais.<par>.atrito | fisica.materiais.<par>.restituicao. */
export function compilarMateriais(dados: Dados): TabelaMateriais {
  const fisica = dados.fisica;
  if (!fisica) throw new Error('data/fisica.ts ausente ou inválido (ver Dados.erros)');
  const chaves = Object.keys(fisica.materiais) as ChavePar[];
  const tabela = Object.fromEntries(chaves.map((par) => {
    return [par, compilarPar(fisica.materiais[par], `fisica.materiais.${par}`, dados.tuning)];
  }));
  return tabela as TabelaMateriais;
}
