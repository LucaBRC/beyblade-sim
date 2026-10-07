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
  /** claude---(ux-efeitos) as cores: a seleção reaberta aplica a paleta do painel (`definir`) sem recriar a tela */
  readonly paleta: { definir(n: number): void };
  abrir(par: readonly [string, string], estadio: string, comparar?: boolean): void;
  fechar(): void;
  tecla(e: KeyboardEvent): void;
  nomesDosModos(): [string, string];
}

/** `paleta`: 1 a 3 (1 neon ciano, 2 brasa, 3 galáxia). */
export const criarTelaSelecao = (paleta: number, l: LigacaoSelecao): TelaDeSelecao => new TelaSelecaoC(l, paleta);

/** claude---(comparacao-3d) A vista de lado do glb na comparação do Tab: `?comparacao3d=1` (ou 0) na URL ganha; senão `arcade.selecao.comparacao3d`
 * do F1/J (≥ 0,5); senão desligada. */
export function comparacao3dDaSelecao(valorDe: (chave: string) => number | undefined, busca: URLSearchParams): boolean {
  const url = busca.get('comparacao3d');
  return url !== null ? url === '1' : (valorDe('arcade.selecao.comparacao3d') ?? 0) >= 0.5;
}

/** claude---(comparacao-3d) o que a interface da batalha passa à tela além dos dados: opções de aparência lidas ao vivo do F1/J (ou da URL). */
export const opcoesDeTela = (
  valorDe: (chave: string) => number | undefined, busca: URLSearchParams, trocarPaleta?: (n: number) => void // claude---(ux-efeitos)
): Pick<LigacaoSelecao, 'comparacao3d' | 'variacoesAgrupadas' | 'trocarPaleta'> => ({
  comparacao3d: () => comparacao3dDaSelecao(valorDe, busca),
  variacoesAgrupadas: () => variacoesAgrupadasDaSelecao(valorDe, busca), // claude---(variacoes-grade)
  ...(trocarPaleta ? { trocarPaleta } : {}), // claude---(ux-efeitos)
});

/** claude---(variacoes-grade) Variações na grade: `?variacoes=agrupadas` (ou `soltas`) na URL ganha; senão `arcade.selecao.variacoes` do F1/J
 * (1 = agrupadas); senão soltas. */
export function variacoesAgrupadasDaSelecao(valorDe: (chave: string) => number | undefined, busca: URLSearchParams): boolean {
  const url = busca.get('variacoes');
  return url !== null ? url === 'agrupadas' : (valorDe('arcade.selecao.variacoes') ?? 0) >= 0.5;
}

/** claude---(ux-efeitos) O tuning que decide se a tela se recria: sem as chaves que só desenham e valem ao vivo (a paleta, o efeito e a câmera orbital), para
 * C, V e O não custarem uma seleção nova (157 fichas e retratos) na próxima abertura. */
export const tuningDaTela = (tuning: Readonly<Record<string, number>>): string => JSON.stringify(
  Object.entries(tuning).filter(([k]) => k !== 'arcade.selecao.paleta' && !k.startsWith('arcade.visual.'))
);

/** A paleta 1–3 do layout C: `?paleta=N` na URL ganha; senão `arcade.selecao.paleta` do F1/J; senão 1. */
export function paletaDaSelecao(valorDe: (chave: string) => number | undefined, busca: URLSearchParams): number {
  const n = Math.round(Number(busca.get('paleta') ?? valorDe('arcade.selecao.paleta') ?? 1));
  return Math.min(3, Math.max(1, Number.isFinite(n) ? n : 1));
}
