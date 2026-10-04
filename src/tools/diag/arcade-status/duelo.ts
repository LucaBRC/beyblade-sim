// claude---(arcade-status)
// Um duelo como o do confrontos (novaRodada + avancar, BB-10, preset Arcade), mas com o ajuste do dono sobre os atributos: serve para
// perguntar "e se todos tivessem DEF 1?" sem mexer em dado nenhum (o ajuste é o do painel da seleção, ajuste-atributos.ts).
import { TETO_S, type Resultado } from '../confrontos/duelo.ts';
import type { ArcadeDaBatalha } from '../../../content/compilar-arcade.ts';
import type { AjusteAtributos } from '../../../content/ajuste-atributos.ts';
import { DT } from '../../../sim/mundo.ts';
import { avancar, novaRodada, type Contexto } from '../../visao/batalha.ts';

export function duelarComAjuste(ctx: Contexto, arcade: ArcadeDaBatalha, vermelho: string, azul: string, semente: number, ajuste?: AjusteAtributos): Resultado {
  const r = novaRodada(ctx, vermelho, azul, semente, arcade, [], ajuste);
  const teto = TETO_S / DT;
  while (!r.resultado && r.mundo.tick < teto) avancar(r, ctx);
  const res = r.resultado;
  return res ? { vencedor: res.vencedor, fim: res.finalizacao, duracao: res.tick * DT } : { vencedor: null, fim: 'teto', duracao: TETO_S };
}
