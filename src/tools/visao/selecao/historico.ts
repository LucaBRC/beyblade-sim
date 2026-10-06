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

// claude---(consertos-pequenos) revanche com combo apagado: a partida guarda só o id (`origem`) e as peças; se o combo sumiu da Oficina,
// o lado cai no bey de fábrica que tem as mesmas peças (se houver) ou no primeiro de fábrica, com um aviso. Sem combo apagado, nada muda.
/** O id que a revanche pode lançar para `e`, e o aviso se foi preciso trocar. `fabrica`: os ids de fábrica; `existe`: o bey está em dados.beys. */
export function origemDaRevanche(
  e: Escolha, existe: (id: string) => boolean, fabrica: readonly string[], pecasDe: (id: string) => Escolha['pecas'] | undefined
): { id: string; aviso: string | null } {
  if (existe(e.origem)) return { id: e.origem, aviso: null };
  const igual = fabrica.find((id) => { const p = pecasDe(id); return p !== undefined && JSON.stringify(p) === JSON.stringify(e.pecas); });
  const id = igual ?? fabrica[0] ?? e.origem;
  return { id, aviso: `O combo '${e.origem}' foi apagado: a revanche usa o bey de fábrica '${id}'.` };
}
