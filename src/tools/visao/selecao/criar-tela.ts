// claude---(selecao-c)
// Escolhe a tela de seleção: a de antes (`TelaSelecao`) ou o layout C (`TelaSelecaoC`, toggle arcade.selecao.layoutC + paleta). O que a interface
// da batalha usa das duas é só `TelaDeSelecao`; a de antes não mudou.
import type { Ficha } from './ficha.ts';
import { TelaSelecaoC } from './tela-c.ts';
import { TelaSelecao } from './tela.ts';
import type { LigacaoSelecao } from './tela.ts';

export interface TelaDeSelecao {
  readonly raiz: HTMLDivElement;
  readonly fichas: ReadonlyMap<string, Ficha>;
  readonly aberta: boolean;
  abrir(par: readonly [string, string], estadio: string, comparar?: boolean): void;
  fechar(): void;
  tecla(e: KeyboardEvent): void;
  nomesDosModos(): [string, string];
}

/** `paleta`: 0 = a tela de antes; 1 a 3 = o layout C naquela paleta (1 neon ciano, 2 brasa, 3 galáxia). */
export const criarTelaSelecao = (paleta: number, l: LigacaoSelecao): TelaDeSelecao => (paleta > 0 ? new TelaSelecaoC(l, paleta) : new TelaSelecao(l));

/**
 * 0 (a tela de antes) ou a paleta 1–3 do layout C. Liga com o toggle `arcade.selecao.layoutC` (>= 0,5) do F1 ou com `?selecaoC=1` na URL (como o
 * `?oficina=1`); a paleta vem de `?paleta=N` ou de `arcade.selecao.paleta`.
 */
export function paletaDaSelecao(valorDe: (chave: string) => number | undefined, busca: URLSearchParams): number {
  const daUrl = busca.get('selecaoC'); // claude---(selecao-c) `?selecaoC=0` desliga (a URL ganha do F1); antes bastava o nome na URL para ligar
  if (!(daUrl !== null ? daUrl !== '0' : (valorDe('arcade.selecao.layoutC') ?? 0) >= 0.5)) return 0;
  const n = Math.round(Number(busca.get('paleta') ?? valorDe('arcade.selecao.paleta') ?? 1));
  return Math.min(3, Math.max(1, Number.isFinite(n) ? n : 1));
}
