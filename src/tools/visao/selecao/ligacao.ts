// claude---(selecao-c-padrao)
// O que a tela de seleção recebe da interface da batalha (o layout C é a única tela): os dados, os ids da grade, os estádios, os modos, o histórico e
// as ações (lançar, voltar, ajustar atributo, abrir a Oficina). Morava em tela.ts, a tela de antes, que saiu.
import type { AjusteAtributos } from '../../../content/ajuste-atributos.ts'; // claude---(selecao-atributos)
import type { Dados } from '../../../content/carregar.ts';
import type { ModosDaBatalha } from '../modos-visao.ts';
import type { AcaoAtributo, Atributo } from './ajuste.ts'; // claude---(painel-j)
import type { Escolha } from './escolha.ts';
import type { Historico } from './historico.ts';

export interface LigacaoSelecao {
  readonly dados: Dados;
  /** ids em ordem alfabética: a ordem da grade. claude---(selecao-teclas) */
  readonly ids: readonly string[];
  /** bb10 e os laboratórios, na ordem da tecla E */
  readonly estadios: readonly string[];
  readonly modos: ModosDaBatalha;
  readonly historico: Historico;
  /** claude---(selecao-atributos) o ajuste do dono em vigor (o mesmo que vai para a batalha); ausente = o medido */
  readonly ajuste?: () => AjusteAtributos | undefined;
  /** claude---(painel-j) − / + / padrão de um atributo do bey (ajuste.ts); a tela redesenha depois */
  readonly ajustar?: (id: string, modo: string | undefined, chave: Atributo, acao: AcaoAtributo) => void;
  /** LANÇAR: o par [1P, 2P] e o estádio */
  confirmar(par: readonly [Escolha, Escolha], estadio: string): void;
  /** Esc: volta à batalha sem lançar */
  fechar(): void;
  /** claude---(consertos-pequenos) mostra um aviso ao dono (revanche com combo apagado); ausente = só o console */
  readonly avisar?: (texto: string) => void;
  /** claude---(oficina-tela) tecla O / botão Oficina; ausente = a Oficina desligada (nem tecla nem botão) */
  readonly abrirOficina?: () => void;
  /** claude---(comparacao-3d) a vista de lado do glb na comparação do Tab (`arcade.selecao.comparacao3d`), lida a cada desenho; ausente = desligada */
  readonly comparacao3d?: () => boolean;
  /** claude---(variacoes-grade) true = variações agrupadas por besta (o dropdown); false/ausente = soltas, um cartão por bey; lido a cada desenho */
  readonly variacoesAgrupadas?: () => boolean;
  /** claude---(ux-efeitos) a tecla C / o botão giram a paleta: leva a escolha ao painel e salva (paleta.ts, guardarPaleta); ausente = só a tela troca */
  readonly trocarPaleta?: (n: number) => void;
}
