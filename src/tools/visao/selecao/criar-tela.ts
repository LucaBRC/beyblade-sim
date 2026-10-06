// claude---(selecao-c-padrao)
// Cria a tela de seleção: o layout C é a única (a de antes saiu em 06-10-2026, pedido do dono). O que a interface da batalha usa da tela é só
// `TelaDeSelecao`. O que ainda se escolhe é a paleta (1 neon ciano, 2 brasa, 3 galáxia).
import type { Ficha } from './ficha.ts';
import type { LigacaoSelecao } from './ligacao.ts';
import { TelaSelecaoC } from './tela-c.ts';

export interface TelaDeSelecao {
  readonly raiz: HTMLDivElement;
  readonly fichas: ReadonlyMap<string, Ficha>;
  readonly aberta: boolean;
  abrir(par: readonly [string, string], estadio: string, comparar?: boolean): void;
  fechar(): void;
  tecla(e: KeyboardEvent): void;
  nomesDosModos(): [string, string];
}

/** `paleta`: 1 a 3 (1 neon ciano, 2 brasa, 3 galáxia). */
export const criarTelaSelecao = (paleta: number, l: LigacaoSelecao): TelaDeSelecao => new TelaSelecaoC(l, paleta);

/** A paleta 1–3 do layout C: `?paleta=N` na URL ganha; senão `arcade.selecao.paleta` do F1/J; senão 1. */
export function paletaDaSelecao(valorDe: (chave: string) => number | undefined, busca: URLSearchParams): number {
  const n = Math.round(Number(busca.get('paleta') ?? valorDe('arcade.selecao.paleta') ?? 1));
  return Math.min(3, Math.max(1, Number.isFinite(n) ? n : 1));
}
