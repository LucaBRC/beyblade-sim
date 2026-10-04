// claude---(confrontos)
// Um duelo pelo caminho da batalha ao vivo (novaRodada + avancar), no BB-10, no preset Arcade (o padrão do jogo) ou Realista,
// modo padrão de cada bey. Só leitura: nada aqui muda regra, dado ou comportamento do sim.
import { compilarArcade, type ArcadeDaBatalha } from '../../../content/compilar-arcade.ts';
import { arcadeDoPreset } from '../../../content/presets-arcade.ts';
import type { Dados } from '../../../content/carregar.ts';
import { DT } from '../../../sim/mundo.ts';
import { avancar, criarContexto, novaRodada, type Contexto } from '../../visao/batalha.ts';

export const PRESETS = ['arcade', 'realista'] as const;
export type Preset = typeof PRESETS[number];
/** s de sim sem resultado: passou disto, o duelo conta como "teto" (a batalha ao vivo não tem teto; o diag de fins usa 75). */
export const TETO_S = 75;

/** Fim do duelo; `burst` o sim ainda não modela (sempre 0 na tabela), fica na lista para a tabela não mudar de forma quando entrar. */
export type Fim = 'ring-out' | 'sleep-out' | 'empate' | 'teto' | 'burst' | 'tempo'; // claude---(batalha-serie-relogio) 'tempo': o relógio da rodada (arcade.partida.relogioS)
export interface Resultado { readonly vencedor: 0 | 1 | null; readonly fim: Fim; readonly duracao: number }

export function contexto(dados: Dados): Contexto { return criarContexto(dados, 'bb10'); }

export function arcadeDoPresetNome(dados: Dados, preset: Preset): ArcadeDaBatalha {
  const a = preset === 'arcade' ? compilarArcade(dados) : arcadeDoPreset(dados, preset);
  if (!a) throw new Error(`preset '${preset}' não existe (data/presets-arcade.ts, data/arcade.ts)`);
  return a;
}

export function duelar(ctx: Contexto, arcade: ArcadeDaBatalha, vermelho: string, azul: string, semente: number): Resultado {
  const r = novaRodada(ctx, vermelho, azul, semente, arcade);
  const teto = TETO_S / DT;
  while (!r.resultado && r.mundo.tick < teto) avancar(r, ctx);
  const res = r.resultado;
  if (!res) return { vencedor: null, fim: 'teto', duracao: TETO_S };
  return { vencedor: res.vencedor, fim: res.finalizacao, duracao: res.tick * DT };
}
