// claude---(ux-efeitos)
// A troca das 3 paletas na própria tela de seleção: a tecla C e um botão discreto (três bolinhas, ao lado do ⚙) giram 1 → 2 → 3 → 1. A tela troca na hora
// (o CSS lê `data-paleta` da raiz) e a escolha vai para o painel pelo mesmo caminho do Salvar da J: muda `arcade.selecao.paleta` e salva só ela
// (POST /__painel/salvar no dev, ajustes salvos no app). Sem a ligação (testes, replay) a tela gira do mesmo jeito e nada é guardado.
import { CHAVE_PALETA_SELECAO } from '../../../content/selecao-ligada.ts';
import { guardarNoPainel } from '../painel-guardar.ts';
import type { Painel } from '../painel.ts';
import { el } from './dom.ts';

export const PALETAS = [
  { nome: 'Neon ciano', cor: '#22d3ee' }, { nome: 'Brasa', cor: '#ff7a1a' }, { nome: 'Galáxia', cor: '#b54dff' },
] as const;

/** A paleta 1 a 3 mais perto de `n`; quebrado, infinito ou NaN volta à 1. */
export const paletaValida = (n: number): number => (Number.isFinite(n) ? Math.min(PALETAS.length, Math.max(1, Math.round(n))) : 1);

/** 1 → 2 → 3 → 1 */
export const proximaPaleta = (n: number): number => (paletaValida(n) % PALETAS.length) + 1;

/** O que a tela chama ao girar: muda a chave no painel e salva só ela (o Salvar da J). */
export function guardarPaleta(painel: Pick<Painel, 'mudar' | 'valorDe' | 'salvar'>): (n: number) => void {
  return (n) => { guardarNoPainel(painel, CHAVE_PALETA_SELECAO, n, true); };
}

export class PaletaDaTela {
  readonly botao: HTMLButtonElement;
  private atual: number;
  private readonly guardar: ((n: number) => void) | undefined;
  private readonly aplicar: (n: number) => void;

  /** `aplicar` põe a paleta na tela (a raiz ainda pode não existir: ela só roda em `definir`); `guardar` leva a escolha ao painel. */
  constructor(inicial: number, guardar: ((n: number) => void) | undefined, aplicar: (n: number) => void) {
    this.atual = paletaValida(inicial);
    this.guardar = guardar;
    this.aplicar = aplicar;
    const b = el('button', 'pal');
    b.type = 'button';
    b.tabIndex = -1; // Enter e Espaço lançam a partida: um botão com o foco os repetiria como clique
    b.addEventListener('mousedown', (e) => e.preventDefault()); // o clique não tira o foco da página (nem do campo de busca)
    b.addEventListener('click', () => { this.ciclar(); b.blur(); });
    for (const p of PALETAS) { const d = el('i'); d.style.background = p.cor; b.append(d); }
    this.botao = b;
    this.marcar();
  }

  /** Só a tela (a seleção que abre com a paleta do painel): não guarda. */
  definir(n: number): void {
    this.atual = paletaValida(n);
    this.aplicar(this.atual);
    this.marcar();
  }

  ciclar(): void {
    this.definir(proximaPaleta(this.atual));
    this.guardar?.(this.atual);
  }

  /** A tecla C. Devolve true se a tecla é desta paleta (segurar a tecla não gira de novo). */
  tecla(e: KeyboardEvent): boolean {
    if (e.code !== 'KeyC') return false;
    if (!e.repeat) this.ciclar();
    return true;
  }

  private marcar(): void {
    this.botao.dataset['paleta'] = String(this.atual);
    this.botao.title = `Cores da tela: ${PALETAS[this.atual - 1]!.nome} (tecla C troca: neon ciano, brasa, galáxia)`;
  }
}
