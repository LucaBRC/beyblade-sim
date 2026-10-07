// claude---(a1-colunas)
// O que a tela de batalha entrega à interface (saiu de interface-batalha.ts pelo limite de 200 linhas).
import type { Dados } from '../../content/carregar.ts';
import type { EstadoControles } from '../../game/controles-tipos.ts'; // claude---(vfx-astra)
import type { ModosDaBatalha } from './modos-visao.ts';
import type { AjusteDoDono } from './selecao/ajuste.ts'; // claude---(painel-j)
import type { LimiaresVfx } from './vfx/niveis.ts';

export interface LigacaoInterface {
  readonly dados: Dados;
  readonly ids: string[]; // claude---(oficina-tela) mutável: os combos da Oficina entram no fim (oficina/combos-no-jogo.ts)
  /** [vermelho, azul], o mesmo array da janela arcade. claude---(selecao-teclas) */
  readonly indices: [number, number];
  readonly modos: ModosDaBatalha;
  readonly limiares: LimiaresVfx;
  readonly hudTexto: HTMLElement;
  estadioAtual(): string;
  rotuloEstadio(): string;
  /** troca o estádio (sem lançar) */
  irParaEstadio(id: string): void;
  lancar(repetir?: boolean): void;
  replay(): boolean;
  /** digitando num campo (painel F1, sliders): as teclas não são da interface */
  digitando(e: KeyboardEvent): boolean;
  /** claude---(painel-j) o ajuste do dono sobre ATK/DEF/STA (um dono só: o main.ts lê o mesmo em todo lançamento) */
  readonly ajuste?: AjusteDoDono;
  /** claude---(preset-realista) o preset da rodada, para o HUD (canal-arcade.ts) */
  preset?(): string;
  metal?(): { ativo: boolean; tick: number; vencedor: boolean; estado?: EstadoControles | null }; // claude---(vfx-astra)
  segura?(): boolean; // claude---(fim-epico) true enquanto o fim épico não passou na tela: o HUD não conta o resultado antes do replay
  lookAtual?(): string; // claude---(vfx-gemini-a)
  serieLigada?(): boolean; // claude---(batalha-serie-relogio) o toggle arcade.partida.serie (o F1 em vigor); ?serie=1 na URL também liga
  valorDe?(chave: string): number | undefined; // claude---(selecao-c-padrao) o F1 em vigor: arcade.selecao.paleta
  escolherPaleta?(n: number): void; // claude---(ux-efeitos) a tecla C da seleção: muda e salva arcade.selecao.paleta (selecao/paleta.ts)
  oficinaLigada?(): boolean; // claude---(oficina-tela) o toggle arcade.oficina.ligado (o F1 em vigor); ?oficina=1 na URL também liga
}
