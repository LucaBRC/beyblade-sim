// claude---(ponta-cs)
// Resumo por coluna (mediana e mín–máx das sementes) e a tabela em markdown de um cenário.
import { percentil } from '../percentis.ts';
import type { Medida } from './rodar.ts';

export interface Resumo { readonly med: number; readonly min: number; readonly max: number; readonly n: number }

/** Mediana (posto mais próximo) e extremos, sem os NaN (bey que acabou antes de 0,5 s). */
export function resumo(x: readonly number[]): Resumo {
  const o = x.filter((v) => Number.isFinite(v)).sort((a, b) => a - b);
  return { med: percentil(o, 50), min: o[0] ?? NaN, max: o[o.length - 1] ?? NaN, n: o.length };
}

export interface Grupo {
  /** 'A', 'B', ..., ou o nome de uma referência */
  readonly id: string;
  readonly nome: string;
  readonly medidas: readonly Medida[];
}

const num = (x: number, d: number): string => (Number.isFinite(x) ? x.toFixed(d) : '-');
const faixa = (r: Resumo, d: number): string => `${num(r.med, d)} [${num(r.min, d)}–${num(r.max, d)}]`;
const pct = (r: Resumo): string => (Number.isFinite(r.med) ? `${(100 * r.med).toFixed(0)}% [${(100 * r.min).toFixed(0)}–${(100 * r.max).toFixed(0)}]` : '-');

/** Linhas markdown: uma por grupo. Cada célula é mediana [mín–máx] de N sementes. */
export function tabela(grupos: readonly Grupo[], limiares: readonly number[]): string[] {
  const cab = ['variante', 'vh (m/s)', 'parado (<2 cm/s)', ...limiares.map((l) => `incl > ${l}°`), 'incl méd (°)', 'incl p90 (°)',
    'incl 0–1 / 1–3 / 3–5 s (°)', 'desloc (mm)', 'r méd (mm)', 'rpm fim', 'fim (saiu/parou/tempo)'];
  const linhas = [`| ${cab.join(' | ')} |`, `|${cab.map(() => '---').join('|')}|`];
  for (const g of grupos) {
    const col = (f: (m: Medida) => number): Resumo => resumo(g.medidas.map(f));
    const conta = (k: Medida['fim']): number => g.medidas.filter((m) => m.fim === k).length;
    const celulas = [
      g.nome, faixa(col((m) => m.vh), 3), pct(col((m) => m.parado)), ...limiares.map((_, k) => pct(col((m) => m.acima[k] as number))),
      faixa(col((m) => m.incl), 1), faixa(col((m) => m.incl90), 1),
      [0, 1, 2].map((k) => num(col((m) => m.inclJanelas[k] as number).med, 1)).join(' / '), faixa(col((m) => m.desloc), 1),
      faixa(col((m) => m.r), 1), faixa(col((m) => m.rpm), 0), `${conta('saiu')}/${conta('parou')}/${conta('tempo')}`,
    ];
    linhas.push(`| ${celulas.join(' | ')} |`);
  }
  return linhas;
}
