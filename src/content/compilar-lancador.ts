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

/** Chaves do tuning: `fisica.lancadorRpm` (a que a bancada e a batalha já leem), `arcade.lancador.forcaMin|forcaMax`. */
export function compilarLancador(dados: Dados): Lancador {
  const a = dados.arcade;
  if (!a) throw new Error('data/arcade.ts ausente ou inválido (ver Dados.erros)');
  const l = {
    omegaMax: resolver(a.lancador.rpmMax, 'fisica.lancadorRpm', dados.tuning),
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
