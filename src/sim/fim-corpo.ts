// claude---(pos-rodada)
// O fim do passo de cada corpo, depois de integrar: saiu da arena? parou (sem giro ou tombou)? Tirado do mundo.ts
// (teto de 200 linhas), com as mesmas contas na mesma ordem.
import { atan2 } from '../core/trig/index.ts';
import type { Fato } from './comandos.ts';
import type { Arena } from './arena.ts';
import { foraDaArena, saidaNoAngulo } from './arena.ts';
import { giro, omega } from './corpo.ts';
import { dot, scale } from '../core/vec3.ts';
import type { PosRodada } from './mesa.ts';
import { AMORTECIMENTO_FORA, TETO_FORA, V_REPOUSO, W_REPOUSO } from './mesa.ts';
import type { Corpo } from './corpo.ts';

export interface CenaFim {
  readonly tick: number;
  readonly arena: Arena | null;
  /** inclinação do eixo com a vertical, rad (mundo.ts) */
  readonly inclinacao: (c: Corpo) => number;
  readonly inclinacaoTombo: number;
  readonly giroMinimo: number;
  readonly dt: number;
  /** null: quem sai congela (a física pura); com ela, quem sai segue simulado */
  readonly posRodada: PosRodada | null;
  /** corpo → tick da saída (só com a pós-rodada); com `paradoSegue`, também o tick da parada */
  readonly fora: Map<number, number>;
}

/** Saída e parada de um corpo ativo; emite `saiu` ou `parou` em `fatos`. */
export function fimDoCorpo(m: CenaFim, c: Corpo, i: number, tocaRoda: ReadonlySet<Corpo>, fatos: Fato[]): void {
  const saiu = m.fora.get(i);
  if (saiu !== undefined) { // claude---(pos-rodada) já saiu: amortece no apoio e dorme ao assentar, sem fato
    const apoiado = c.contato !== null || tocaRoda.has(c);
    if (apoiado) { const f = 1 - AMORTECIMENTO_FORA * m.dt; c.v = scale(c.v, f); c.L = scale(c.L, f); }
    if ((apoiado && assentou(c)) || m.tick - saiu >= TETO_FORA) c.ativo = false;
    return;
  }
  if (m.arena && foraDaArena(m.arena, c.p.x, c.p.z)) {
    if (m.posRodada) m.fora.set(i, m.tick); // claude---(pos-rodada) segue ativo: voa, cai na mesa e para
    else c.ativo = false;
    fatos.push({ tick: m.tick, tipo: 'saiu', corpo: i, saida: saidaNoAngulo(m.arena, atan2(c.p.z, c.p.x)) });
    return;
  }
  const tombou = m.inclinacao(c) > m.inclinacaoTombo && tocaRoda.has(c);
  const motivo = Math.abs(giro(c)) < m.giroMinimo ? 'sem-giro' : tombou ? 'tombou' : null;
  if (motivo) {
    if (m.posRodada?.mesa.paradoSegue) m.fora.set(i, m.tick); // claude---(calibrar-pontas) segue com colisão e desliza até assentar, como quem sai
    else c.ativo = false;
    fatos.push({ tick: m.tick, tipo: 'parou', corpo: i, motivo });
  }
}

// claude---(pos-rodada) devagar na translação e no giro
function assentou(c: Corpo): boolean {
  const w = omega(c);
  return dot(c.v, c.v) < V_REPOUSO * V_REPOUSO && dot(w, w) < W_REPOUSO * W_REPOUSO;
}
