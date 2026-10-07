// claude---(a1-colunas)
// Os tipos do canal da janela arcade e a regra de que chaves vão sempre ao F1 (saíram de canal-arcade.ts pelo limite de 200 linhas).
import type { GolpesLigados } from '../controles/controlador.ts';
import type { Painel } from './painel.ts';
import { urlDaJanela } from '../painel-arcade/nova/toggle.ts'; // claude---(selecao-teclas) claude---(janela-j)

/** claude---(selecao-teclas) abre a janela J: a tecla J (canal-arcade.ts) e o botão ⚙ da seleção usam este mesmo caminho; o toggle da janela-j
 * (`visao.janelaJ.nova`, lido a cada abertura por `urlDaJanela`) escolhe a J nova ou a de hoje. claude---(janela-j) */
export function abrirJanelaArcade(): void { window.open(urlDaJanela(), 'painel-arcade'); }

// claude---(oficina-tela) chaves que vão sempre ao F1 (em todo preset): o rpm do lançador e o toggle da Oficina (não é do arcade da rodada)
// claude---(batalha-serie-relogio) a série e o relógio valem em todo preset claude---(leva-efeitos-sons) e os efeitos e sons do 3DS
// claude---(leva-lancador-cenario) o lançador 3D e o cenário
// claude---(selecao-c) e o toggle do layout C da seleção
export const vaiAoF1 = (k: string): boolean => k === 'fisica.lancadorRpm' || k === 'arcade.oficina.ligado' || k.startsWith('arcade.selecao.') || k.startsWith(
  'arcade.partida.'
) || k.startsWith('arcade.ds3.') || k === 'arcade.lancador3d.ligado' || k === 'arcade.cenario.escolha'
  || k.startsWith('arcade.visual.') || k.startsWith('arcade.som.'); // claude---(ux-efeitos) o efeito e a câmera orbital claude---(sfx-bonitos) o banco de sons

/** O que o canal usa do painel F1. */
export type PainelDoCanal = Pick<Painel, 'mudar' | 'valorDe' | 'alterada' | 'salvar' | 'digitando'>
  & Partial<Pick<Painel, 'pendentes' | 'voltarChaves' | 'ligarPerfil'>>; // claude---(configs-livres) o perfil (perfil-canal.ts); o teste pode não ter

export interface LigacaoBatalha {
  readonly painel: PainelDoCanal;
  /** ids em ordem (os índices da batalha apontam para cá) */
  readonly ids: readonly string[];
  /** [vermelho, azul]: o canal troca no lugar quando a janela escolhe o par */
  readonly indices: [number, number];
  lancar(repetir: boolean): void;
  semente(): number;
  /** ?replay=: troca de par e física pura não valem (mudariam o resultado) */
  replay(): boolean;
  /** claude---(painel-b) os interruptores do painel F da batalha (tecla F); ausente = sem painel */
  golpes?(): GolpesLigados;
}

/** O pedaço do BroadcastChannel que o canal usa (o teste passa um de mentira). */
export interface CanalMinimo {
  postMessage(m: unknown): void;
  onmessage: ((e: { data: unknown }) => void) | null;
}
