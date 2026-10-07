// claude---(atributos-v4)
// Dos impactos ao resumo em Markdown: as métricas M1a, M1b, M2 e M3 da spec (rascunhos/relatorios/balanceamento-v4.md §4), os ticks por impacto e o J
// do 2º tick em diante (a pergunta do revisor: se passar de ~1,5× o 1º tick, o F do T1 passa a valer só no 1º tick).
import { forcaCandidata, PADRAO_CHOQUE_V4, type ParamsChoqueV4 } from '../../../regras/arcade-v4-choque.ts';
import type { Impacto } from './trabalhador.ts';

const q = (v: readonly number[], p: number): number => {
  const s = [...v].sort((x, y) => x - y); return s.length ? s[Math.min(s.length - 1, Math.round(p * (s.length - 1)))]! : NaN;
};
const n2 = (x: number): string => (Number.isFinite(x) ? x.toFixed(2) : '—');
const mN = (x: number): string => (Number.isFinite(x) ? (1000 * x).toFixed(1) : '—');
const muRed = (i: Impacto): number => (i.ma * i.mb) / (i.ma + i.mb) / 1000;
export const jTotal = (i: Impacto): number => i.j1 + i.jResto;

/** expoente e r do ajuste log(y) = a + b·log(x) */
export function ajusteLog(pts: readonly (readonly [number, number])[]): { b: number; r: number; n: number } {
  const l = pts.filter(([x, y]) => x > 0 && y > 0).map(([x, y]) => [Math.log(x), Math.log(y)] as const);
  const n = l.length, mx = l.reduce((s, p) => s + p[0], 0) / n, my = l.reduce((s, p) => s + p[1], 0) / n;
  let sxy = 0, sxx = 0, syy = 0;
  for (const [x, y] of l) { sxy += (x - mx) * (y - my); sxx += (x - mx) ** 2; syy += (y - my) ** 2; }
  return { b: sxy / sxx, r: sxy / Math.sqrt(sxx * syy), n };
}

export interface Metricas {
  readonly n: number; readonly m1a: number; readonly m1b: { b: number; r: number; n: number }; readonly m2: number; readonly m3: number;
  readonly ticks: [number, number]; readonly resto: [number, number]; readonly restoAcima: number; readonly jp: [number, number];
}

/** `p`: os números do T1 (fMax da varredura) para a faixa linear da M1a */
export function metricas(im: readonly Impacto[], p: ParamsChoqueV4 = PADRAO_CHOQUE_V4): Metricas {
  const linear = im.filter((i) => { const f = forcaCandidata(p, i.ma / 1000, i.mb / 1000, i.vAp); return f > p.fRef && f < p.fMax; }).length;
  const m1b = ajusteLog(im.filter((i) => i.vAp > 0.05).map((i) => [muRed(i) * i.vAp, jTotal(i)] as const));
  const js = im.map(jTotal);
  const m3 = im.filter((i) => Math.abs(i.ma - i.mb) > 3 && i.dva + i.dvb > 0.05).map((i) => {
    const [mL, dvL, mP, dvP] = i.ma < i.mb ? [i.ma, i.dva, i.mb, i.dvb] : [i.mb, i.dvb, i.ma, i.dva];
    return dvL / Math.max(1e-9, dvP) / (mP / mL);
  });
  const resto = im.map((i) => i.jResto / i.j1);
  return {
    n: im.length, m1a: linear / Math.max(1, im.length), m1b, m2: q(js, 0.9) / q(js, 0.5), m3: q(m3, 0.5),
    ticks: [q(im.map((i) => i.ticks), 0.5), q(im.map((i) => i.ticks), 0.9)], resto: [q(resto, 0.5), q(resto, 0.9)],
    restoAcima: resto.filter((x) => x > 1.5).length / Math.max(1, im.length), jp: [q(js, 0.5), q(js, 0.9)],
  };
}

export function resumir(im: readonly Impacto[], titulo: string, p: ParamsChoqueV4 = PADRAO_CHOQUE_V4): string {
  const k = metricas(im, p);
  const faixas: [number, number][] = [[-9, 0.2], [0.2, 0.5], [0.5, 1], [1, 9]];
  return [
    `# Choque v4 (medida A) — ${titulo}`, '',
    `${k.n} impactos (definição do arcade-coice: rearme de 6 ticks). Faixa linear da M1a com fRef ${p.fRef} N e fMax ${p.fMax} N.`, '',
    '| métrica | valor | alvo (spec §4) |', '|---|--:|---|',
    `| M1a: impactos na faixa linear | ${(100 * k.m1a).toFixed(0)}% | ≥ 30% (provisório; fixar aqui) |`,
    `| M1b: expoente de J por impacto em μ_red·v_ap (v_ap > 0,05; r; n) | ${n2(k.m1b.b)} (r ${n2(k.m1b.r)}, n ${k.m1b.n}) | ≥ 0,35 |`,
    `| M2: J p90/p50 por impacto | ${n2(k.m2)} (${mN(k.jp[1])} / ${mN(k.jp[0])} mN·s) | ≥ 2 |`,
    `| M3: (Δv_leve/Δv_pesado) ÷ (m_pesado/m_leve), p50 | ${n2(k.m3)} | 0,85–1,15 (só vale com ATK = DEF = STA: \`arcade.atributos.notaK=0\`) |`,
    `| ticks com impulso por impacto, p50 / p90 | ${k.ticks[0]} / ${k.ticks[1]} | — |`,
    `| J do 2º tick em diante ÷ J do 1º, p50 / p90 | ${n2(k.resto[0])} / ${n2(k.resto[1])} | se passar de ~1,5: o F só no 1º tick |`,
    `| impactos com J do 2º tick em diante > 1,5× o 1º | ${(100 * k.restoAcima).toFixed(0)}% | — |`, '',
    '| aproximação (m/s) | impactos | J p50 (mN·s) |', '|---|--:|--:|',
    ...faixas.map(([a, b]) => {
      const f = im.filter((i) => i.vAp >= a && i.vAp < b);
      return `| ${a < -1 ? '< ' + b : b > 1 ? '> ' + a : a + '–' + b} | ${f.length} | ${mN(q(f.map(jTotal), 0.5))} |`;
    }), '',
  ].join('\n');
}
