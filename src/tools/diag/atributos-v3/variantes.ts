// claude---(atributos-v3)
import type { Dados } from '../../../content/carregar.ts';
import { compilarArcade, type ArcadeDaBatalha } from '../../../content/compilar-arcade.ts';
import { arcadeDaRodada } from '../../../content/atributos-rodada.ts';
import { brutos, compilarParamsAtributos } from '../../../content/atributos-arcade.ts';
import { compilarBey } from '../../../content/compilar-bey.ts';

export const VERSOES = ['a', 'b', 'c', 'd'] as const;
export type Versao = typeof VERSOES[number];
export const DESCRICOES = { a: 'atual', b: 'todos 1, aplicação atual', c: 'atributos atuais, aplicação corrigida', d: 'notas v3, aplicação corrigida' };

export function dadosDaVersao(d: Dados, versao: Versao): Dados {
  return { ...d, tuning: { ...d.tuning, 'arcade.atributos.modelo': versao === 'd' ? 1 : 0 } };
}

/** Contrafactuais só em memória: c conserva os três multiplicadores antigos, inclusive ATK. */
export function rodadaDaVersao(d: Dados, versao: Versao, ids: readonly string[]): ArcadeDaBatalha {
  const base = compilarArcade(d);
  const rodada = arcadeDaRodada(d, base, ids);
  if (versao === 'a' || versao === 'd') return rodada;
  if (versao === 'b') return { ...rodada, regras: { ...rodada.regras, corpos: ids.map(() => ({ atk: 1, def: 1, sta: 1 })) } };
  const k = compilarParamsAtributos(d)!;
  const corpos = rodada.regras.corpos!.map((at, i) => ({ ...at, spd: 1, pas: brutos(compilarBey(ids[i]!, d)).vida / k.ancora.sta.mediana / at.sta }));
  return { ...rodada, regras: { ...rodada.regras, atributosV3: true, corpos } };
}
