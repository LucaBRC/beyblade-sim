// claude---(pos-rodada)
// O fim do passo de cada corpo, depois de integrar: saiu da arena? parou (sem giro ou tombou)? Tirado do mundo.ts
// (teto de 200 linhas), com as mesmas contas na mesma ordem.
import { atan2 } from '../core/trig/index.ts';
import type { Fato } from './comandos.ts';
import type { Arena } from './arena.ts';
import { foraDaArena, saidaNoAngulo } from './arena.ts';
import { giro } from './corpo.ts';
import type { Corpo } from './corpo.ts';

export interface CenaFim {
  readonly tick: number;
  readonly arena: Arena | null;
  /** inclinação do eixo com a vertical, rad (mundo.ts) */
  readonly inclinacao: (c: Corpo) => number;
  readonly inclinacaoTombo: number;
  readonly giroMinimo: number;
}

/** Saída e parada de um corpo ativo; emite `saiu` ou `parou` em `fatos`. */
export function fimDoCorpo(m: CenaFim, c: Corpo, i: number, tocaRoda: ReadonlySet<Corpo>, fatos: Fato[]): void {
  if (m.arena && foraDaArena(m.arena, c.p.x, c.p.z)) {
    c.ativo = false;
    fatos.push({ tick: m.tick, tipo: 'saiu', corpo: i, saida: saidaNoAngulo(m.arena, atan2(c.p.z, c.p.x)) });
    return;
  }
  const tombou = m.inclinacao(c) > m.inclinacaoTombo && tocaRoda.has(c);
  const motivo = Math.abs(giro(c)) < m.giroMinimo ? 'sem-giro' : tombou ? 'tombou' : null;
  if (motivo) {
    c.ativo = false;
    fatos.push({ tick: m.tick, tipo: 'parou', corpo: i, motivo });
  }
}
