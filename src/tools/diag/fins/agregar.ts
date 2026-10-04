// claude---(diag-fins)
// Agrega os registros das batalhas: causa do fim por confronto e estádio, e o orçamento de perda de giro por fonte.
// Percentis pelo posto mais próximo (percentis.ts): o valor é sempre uma amostra medida.
import { percentil } from '../percentis.ts';
import { FONTES, REFERENCIA, novoOrcamento, type Causa, type Orcamento, type Registro } from './tipos.ts';

export interface P3 { n: number; p10: number; p50: number; p90: number }
export const p3 = (xs: readonly number[]): P3 => {
  const o = xs.filter(Number.isFinite).sort((a, b) => a - b);
  return o.length ? { n: o.length, p10: percentil(o, 10), p50: percentil(o, 50), p90: percentil(o, 90) } : { n: 0, p10: NaN, p50: NaN, p90: NaN };
};

export const CAUSAS: readonly Causa[] = ['ring-out', 'sleep-out', 'tombo', 'tempo-limite', 'empate'];
const contar = (): Record<Causa, number> => ({ 'ring-out': 0, 'sleep-out': 0, tombo: 0, 'tempo-limite': 0, empate: 0 });

export interface LinhaCausa {
  estadio: string; confronto: string; n: number; causas: Record<Causa, number>;
  tempo: P3; antes2s: number; antes5s: number;
  /** tempo por causa */
  tempoPorCausa: Partial<Record<Causa, P3>>;
}

/** Uma linha por confronto × estádio; confronto 'todos' junta os confrontos do estádio. */
export function causasPorConfronto(regs: readonly Registro[]): LinhaCausa[] {
  const grupos = new Map<string, Registro[]>();
  for (const r of regs) for (const c of [r.confronto, 'todos']) {
    const k = `${r.estadio}\u0000${c}`;
    grupos.set(k, [...(grupos.get(k) ?? []), r]);
  }
  return [...grupos.entries()].map(([k, rs]) => {
    const [estadio, confronto] = k.split('\u0000') as [string, string];
    const causas = contar();
    for (const r of rs) causas[r.causa]++;
    const tempoPorCausa: Partial<Record<Causa, P3>> = {};
    for (const c of CAUSAS) if (causas[c] > 0) tempoPorCausa[c] = p3(rs.filter((r) => r.causa === c).map((r) => r.tempo));
    return {
      estadio, confronto, n: rs.length, causas, tempo: p3(rs.map((r) => r.tempo)), tempoPorCausa,
      antes2s: rs.filter((r) => r.tempo < 2).length / rs.length, antes5s: rs.filter((r) => r.tempo < 5).length / rs.length,
    };
  });
}

export interface LinhaOrcamento {
  grupo: string; lados: number;
  /** soma dos giros iniciais e das perdas (rad/s) e a perda em % do giro inicial */
  inicial: number; perda: number; perdaPct: number;
  /** soma de cada fonte (rad/s) e em % da perda total */
  fontes: Orcamento; fontesPct: Orcamento;
  /** memo (fora da soma): o que o ar teria perdido a mais sem a escala, hp e STA do arcade */
  arEconomizadoPct: number;
}

const tipoDe = (id: string): string => REFERENCIA.find(([, i]) => i === id)?.[0] ?? id;

/** Orçamento por tipo de bey (os 4 de referência), por estádio e o total: soma ao longo das batalhas, não média de razões. */
export function orcamentoPorGrupo(regs: readonly Registro[]): LinhaOrcamento[] {
  const grupos = new Map<string, { n: number; ini: number; perda: number; f: Orcamento; ar: number }>();
  const entra = (g: string, ini: number, fin: number, f: Orcamento, ar: number): void => {
    const a = grupos.get(g) ?? { n: 0, ini: 0, perda: 0, f: novoOrcamento(), ar: 0 };
    a.n++; a.ini += ini; a.perda += ini - fin; a.ar += ar;
    for (const k of FONTES) a.f[k] += f[k];
    grupos.set(g, a);
  };
  for (const r of regs) r.lado.forEach((l, i) => {
    for (const g of [`tipo:${tipoDe(r.lados[i]!)}`, `estadio:${r.estadio}`, 'todos']) entra(g, l.inicial, l.final, l.fontes, l.arEconomizado);
  });
  return [...grupos.entries()].map(([grupo, a]) => ({
    grupo, lados: a.n, inicial: a.ini, perda: a.perda, perdaPct: (100 * a.perda) / a.ini,
    fontes: a.f, fontesPct: Object.fromEntries(FONTES.map((k) => [k, (100 * a.f[k]) / a.perda])) as Orcamento,
    arEconomizadoPct: (100 * a.ar) / a.perda,
  })).sort((x, y) => x.grupo.localeCompare(y.grupo));
}
