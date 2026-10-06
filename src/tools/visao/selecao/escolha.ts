// claude---(selecao-hud)
// O que a tela de seleção produz para cada lado: a lista de peças mais o bey de onde ela veio. Hoje toda escolha vem
// de um bey pronto de data/beys (as peças dele, sem troca); o editor de combos (misturar peças) vai produzir este
// mesmo tipo, com `origem` apontando o bey que serviu de base.
import type { Dados } from '../../../content/carregar.ts';
import type { Bey } from '../../../content/tipos.ts';

/** claude---(selecao-c-padrao) o "id" do cartão ALEATÓRIO da grade (morava em grade.ts, a grade de antes) */
export const ALEATORIO = '?';

/** ids das peças, no formato de `pecas` de data/beys/*.ts */
export type PecasDaEscolha = Bey['pecas'];

export interface Escolha {
  /** id do bey de data/beys de onde as peças vieram; hoje o sim compila por ele (compilarBey) */
  readonly origem: string;
  readonly pecas: PecasDaEscolha;
}

/** A escolha de um bey pronto. Id que não existe é erro. */
export function escolhaDoBey(dados: Pick<Dados, 'beys'>, id: string): Escolha {
  const bey = dados.beys.get(id);
  if (!bey) throw new Error(`bey '${id}' não existe em data/beys`);
  return { origem: id, pecas: { ...bey.pecas } };
}

/** `?a=<id>` / `?b=<id>`: a escolha do lado, ou null se ausente ou se o id não existe. */
export function escolhaDaUrl(dados: Pick<Dados, 'beys'>, valor: string | null): Escolha | null {
  return valor !== null && dados.beys.has(valor) ? escolhaDoBey(dados, valor) : null;
}
