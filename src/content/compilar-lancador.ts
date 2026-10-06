// claude---(catalogo)
// O lançador da camada arcade (data/arcade.ts) em SI. O sim só recebe `omega` no LaunchParams.
import { resolver } from './carregar.ts';
import type { Dados } from './carregar.ts';

export interface Lancador {
  /** giro no puxão máximo, rad/s */
  readonly omegaMax: number;
  /** fração de omegaMax no puxão mais fraco e no mais forte */
  readonly forcaMin: number;
  readonly forcaMax: number;
}

// claude---(fonte-unica) A FONTE ÚNICA do giro do lançador (rad/s). Antes cada tela, bancada e diag resolvia `fisica.lancadorRpm` por conta
// própria, com reserva de 500 (visão, diag) ou 576 (solo.ts). A reserva só vale se data/fisica.ts não carrega (o duelo e o lab lançam erro
// antes); o valor de jogo é 4750 rpm ≈ 497,4 rad/s (data/arcade.ts), então nenhuma das duas é o valor real. Uma só: 500 (a da visão).
export const GIRO_LANCADOR_RESERVA = 500;
export const giroDoLancador = (dados: Dados): number =>
  dados.fisica ? resolver(dados.fisica.lancadorRpm, 'fisica.lancadorRpm', dados.tuning) : GIRO_LANCADOR_RESERVA;

/** Chaves do tuning: `fisica.lancadorRpm` (a que a bancada e a batalha já leem), `arcade.lancador.forcaMin|forcaMax`. */
export function compilarLancador(dados: Dados): Lancador {
  const a = dados.arcade;
  if (!a) throw new Error('data/arcade.ts ausente ou inválido (ver Dados.erros)');
  const l = {
    omegaMax: giroDoLancador(dados), // claude---(fonte-unica) data/fisica.ts aponta para arcade.lancador.rpmMax (o mesmo Valor)
    forcaMin: resolver(a.lancador.forcaMin, 'arcade.lancador.forcaMin', dados.tuning),
    forcaMax: resolver(a.lancador.forcaMax, 'arcade.lancador.forcaMax', dados.tuning),
  };
  if (l.forcaMin > l.forcaMax) throw new Error(`arcade: forcaMin (${l.forcaMin}) maior que forcaMax (${l.forcaMax})`);
  return l;
}

/** `omega` do LaunchParams para um puxão de força `forca` (fração; presa entre forcaMin e forcaMax). */
export function omegaDoLancamento(l: Lancador, forca: number): number {
  const f = Math.min(Math.max(forca, l.forcaMin), l.forcaMax);
  return l.omegaMax * f;
}

/** claude---(lancamento-forca) A força do lançamento da batalha (toggle em teste `arcade.lancador.ligado`, desligado = como antes). */
export interface ForcaDoLancamento {
  readonly ligado: boolean;
  /** a força do jogador (lado 0): fração do giro máximo, já presa entre `min` e `max` */
  readonly jogador: number;
  readonly min: number;
  readonly max: number;
}

export const FORCA_NEUTRA: ForcaDoLancamento = { ligado: false, jogador: 1, min: 1, max: 1 };

/** Chaves do tuning: `arcade.lancador.ligado` (0/1) e `arcade.lancador.forcaJogador`. Sem o arquivo: neutra. Resolve as duas chaves mesmo desligada
 * (o catálogo marca como "sem uso" a que a compilação não lê). */
export function compilarForca(dados: Dados): ForcaDoLancamento {
  const g = dados.arcade?.lancador;
  if (!g) return FORCA_NEUTRA;
  const { forcaMin: min, forcaMax: max } = compilarLancador(dados);
  const ligado = g.ligado ? resolver(g.ligado, 'arcade.lancador.ligado', dados.tuning) >= 0.5 : false;
  const jogador = g.forcaJogador ? resolver(g.forcaJogador, 'arcade.lancador.forcaJogador', dados.tuning) : 1;
  return { ligado, jogador: Math.min(Math.max(jogador, min), max), min, max };
}
