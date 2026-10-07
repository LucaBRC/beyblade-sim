// claude---(atributos-v4)
// A compilação do Atributos v4 (arcade.atributos.modelo = 2; spec rascunhos/relatorios/balanceamento-v4.md §3.0): monta `v4` e, nos passos
// seguintes, o triângulo, o equilíbrio e o coice base INTEIROS a partir das chaves arcade.v4.* (um dono por objeto: as chaves do v3 para eles ficam
// sem efeito). Passo 0b: o objeto abre vazio (só a versão), e o v4 desliga o triângulo, o equilíbrio e o coice base do v3.
import type { Dados } from './carregar.ts';
import type { RegrasArcade } from '../regras/arcade.ts';

/** O que o v4 põe nas regras no lugar do que o v3 põe (triângulo, equilíbrio e coice base ficam de fora até o v4 ter os seus). */
export type ParteV4 = Pick<RegrasArcade, 'v4'>;

export function compilarV4(_dados: Dados): ParteV4 {
  return { v4: { versao: 4 } };
}
