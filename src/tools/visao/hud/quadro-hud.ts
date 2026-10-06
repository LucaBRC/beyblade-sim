// claude---(a1-colunas)
// O que a tela entrega ao HUD a cada quadro (saiu de hud-tela.ts pelo limite de 200 linhas).
import type { Placar } from '../../../game/placar.ts';
import type { EstadoControles } from '../../../game/controles-tipos.ts'; // claude---(vfx-astra)
import type { Rodada } from '../batalha.ts';
import type { DaSerie } from '../serie-visao.ts'; // claude---(batalha-serie-relogio)

export interface QuadroHud {
  readonly rodada: Rodada;
  readonly metal?: { ativo: boolean; tick: number; vencedor: boolean; estado?: EstadoControles | null }; // claude---(vfx-astra)
  readonly segura?: boolean; // claude---(fim-epico) o fim épico ainda no replay: o resultado e os eventos esperam o render (como no metal)
  /** nome do modo (K) de cada lado; '' sem modos */
  readonly modos: readonly [string, string];
  readonly estadio: string;
  /** número da rodada com este par */
  readonly numero: number;
  /** placar da partida; null = sem modo de partida (o centro mostra só a rodada) */
  readonly placar: Placar | null;
  readonly pontosParaVencer: number;
  readonly pausado: boolean;
  readonly lento: boolean;
  /** claude---(preset-realista) o preset que vale nesta rodada (ARCADE, REALISTA, FÍSICA PURA); ausente = não mostra */
  readonly preset?: string;
  readonly look?: string; // claude---(vfx-gemini-a) claude---(vfx-gemini-b)
  /** claude---(batalha-serie-relogio) a série ao vivo (arcade.partida.serie); ausente = uma rodada, R relança */
  readonly serie?: DaSerie | null;
}
