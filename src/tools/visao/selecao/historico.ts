// claude---(selecao-hud)
// As últimas partidas da sessão (só em memória), a revanche e trocar lados do rodapé da seleção. Puro: sem DOM.
import type { Escolha } from './escolha.ts';

export interface Partida {
  /** [1P vermelho, 2P azul] */
  readonly escolhas: readonly [Escolha, Escolha];
  /** id do estádio (bb10, lab-…) */
  readonly estadio: string;
  /** o que aconteceu, em palavras (ex.: 'azul · ring-out') */
  readonly resultado: string;
}

export class Historico {
  private readonly partidas: Partida[] = [];
  private readonly max: number;
  constructor(max = 4) { this.max = max; }

  /** A mais nova entra no topo; passou de `max`, a mais velha sai. */
  registrar(p: Partida): void {
    this.partidas.unshift(p);
    this.partidas.length = Math.min(this.partidas.length, this.max);
  }

  /** A mais nova primeiro. */
  get lista(): readonly Partida[] { return this.partidas; }

  /** Revanche = o par e o estádio da última partida (a semente é nova); null sem partida. */
  revanche(): Pick<Partida, 'escolhas' | 'estadio'> | null {
    const p = this.partidas[0];
    return p ? { escolhas: p.escolhas, estadio: p.estadio } : null;
  }
}

/** 1P vira 2P e vice-versa (cópia nova). */
export const trocarLados = <T>(par: readonly [T, T]): [T, T] => [par[1], par[0]];
