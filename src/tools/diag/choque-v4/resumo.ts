// claude---(atributos-v4)
// Dos impactos ao resumo em Markdown: as métricas M1a, M1b, M2 e M3 da spec (rascunhos/relatorios/balanceamento-v4.md §4), os ticks por impacto e o J
// do 2º tick em diante (a pergunta do revisor: se passar de ~1,5× o 1º tick, o F do T1 passa a valer só no 1º tick).
import { forcaCandidata, PADRAO_CHOQUE_V4, type ParamsChoqueV4 } from '../../../regras/arcade-v4-choque.ts';
import { DT } from '../../../sim/mundo.ts';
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
  readonly n: number; readonly m1a: number; readonly m1aSegurou: number; readonly cortados: number;
  readonly m1b: { b: number; r: number; n: number }; readonly m2: number; readonly m2j1: number; readonly m3: number;
  readonly ticks: [number, number]; readonly resto: [number, number]; readonly restoAcima: number; readonly jp: [number, number];
}

/** `p`: os números do T1 (fMax da varredura) para a faixa linear da M1a */
export function metricas(im: readonly Impacto[], p: ParamsChoqueV4 = PADRAO_CHOQUE_V4): Metricas {
  const F = (i: Impacto): number => forcaCandidata(p, i.ma / 1000, i.mb / 1000, i.vAp);
  const naFaixa = im.filter((i) => F(i) > p.fRef && F(i) < p.fMax);
  // claude---(atributos-v4) a M1a medida (pedido do revisor): o 1º tick chegou ao teto que a lei daria, j1 ≥ 0,95·F·dt.
  // A abertura sai do NUMERADOR (o denominador fica com todos): lá o teto é o fAbertura, o mesmo de hoje, e contar o impacto como "a lei segurou"
  // daria crédito ao teto do v3 (Crivo, 07-10: +4,4 a +5,3 pp no v3.json). Abertura = o 1º impacto da rodada com v_ap ≥ vmin (no sim, o primeiroPar
  // marca o 1º disparo confirmado, que pede v_ap ≥ vmin) ou t < aberturaS. Uma rodada = (par, semente), um par só de beys.
  const abertura = new Set<Impacto>(), rodadas = new Set<string>();
  for (const i of [...im].sort((a, b) => a.t - b.t)) {
    const r = `${i.par}/${i.semente}`;
    if (!rodadas.has(r) && i.vAp >= p.vmin) { rodadas.add(r); abertura.add(i); }
  }
  const segurou = naFaixa.filter((i) => !abertura.has(i) && !(i.t < p.aberturaS) && i.j1 >= 0.95 * F(i) * DT).length;
  const m1b = ajusteLog(im.filter((i) => i.vAp > 0.05).map((i) => [muRed(i) * i.vAp, jTotal(i)] as const));
  const js = im.map(jTotal);
  // claude---(atributos-v4) a M3 com o Δv do 1º tick (pedido do revisor): o do impacto inteiro leva o declive e a ponta, que puxam a razão para 1
  const m3 = im.filter((i) => Math.abs(i.ma - i.mb) > 3 && i.dv1a + i.dv1b > 0).map((i) => {
    const [mL, dvL, mP, dvP] = i.ma < i.mb ? [i.ma, i.dv1a, i.mb, i.dv1b] : [i.mb, i.dv1b, i.ma, i.dv1a];
    return dvL / Math.max(1e-9, dvP) / (mP / mL);
  });
  const resto = im.map((i) => i.jResto / i.j1);
  return {
    n: im.length, m1a: naFaixa.length / Math.max(1, im.length), m1aSegurou: segurou / Math.max(1, im.length),
    // claude---(atributos-v4) a M2 sobre o j1 (o 1º tick, onde o T1 age): o J total do v3 já dá 2,00 por quantização (2 ticks no teto)
    m2j1: q(im.map((i) => i.j1), 0.9) / q(im.map((i) => i.j1), 0.5),
    cortados: im.filter((i) => i.cortado).length, m1b, m2: q(js, 0.9) / q(js, 0.5), m3: q(m3, 0.5),
    ticks: [q(im.map((i) => i.ticks), 0.5), q(im.map((i) => i.ticks), 0.9)], resto: [q(resto, 0.5), q(resto, 0.9)],
    restoAcima: resto.filter((x) => x > 1.5).length / Math.max(1, im.length), jp: [q(js, 0.5), q(js, 0.9)],
  };
}

/** `m3Vale`: a rodada teve ATK = DEF = STA (`arcade.atributos.notaK` = 0); sem isso a M3 sai rotulada, não como a métrica */
export function resumir(im: readonly Impacto[], titulo: string, p: ParamsChoqueV4 = PADRAO_CHOQUE_V4, m3Vale = false): string {
  const k = metricas(im, p);
  const faixas: [number, number][] = [[-9, 0.2], [0.2, 0.5], [0.5, 1], [1, 9]];
  return [
    `# Choque v4 (medida A) — ${titulo}`, '',
    `${k.n} impactos (definição do arcade-coice: rearme de 6 ticks; ${k.cortados} cortados pelo fim da rodada, incluídos).`
      + ` Faixa linear da M1a com fRef ${p.fRef} N e fMax ${p.fMax} N.`
      + ` v_ap: as velocidades de antes do solver do 1º tick (g.antes) em ${(100 * im.filter((i) => i.vDeAntes).length / Math.max(1, k.n)).toFixed(0)}%`
      + ' dos impactos; no resto, as do começo do tick (sem a gravidade do tick, ~5 mm/s).', '',
    '| métrica | valor | alvo (spec §4) |', '|---|--:|---|',
    // claude---(atributos-v4) a meta vale sobre a M1a medida (crítica de 07-10): a previsão sai perto de 45–50% por construção, em qualquer jogo
    `| **M1a** medida: na faixa linear e com j1 ≥ 0,95·F·dt (o teto do T1 segurou) | ${(100 * k.m1aSegurou).toFixed(0)}% | **≥ 30%** (fixo) |`,
    `| M1a previsão: a lei aplicada às entradas (informação; por construção) | ${(100 * k.m1a).toFixed(0)}% | — |`,
    `| M1b: expoente de J por impacto em μ_red·v_ap (v_ap > 0,05; r; n) | ${n2(k.m1b.b)} (r ${n2(k.m1b.r)}, n ${k.m1b.n}) | ≥ 0,35 |`,
    `| **M2**: j1 p90/p50 (o 1º tick, onde o T1 age) | ${n2(k.m2j1)} | **≥ 2** |`,
    `| J total p90/p50 por impacto (informação; no v3 dá 2,00 por quantização) | ${n2(k.m2)} (${mN(k.jp[1])} / ${mN(k.jp[0])} mN·s) | — |`,
    m3Vale ? `| M3: (Δv_leve/Δv_pesado do 1º tick) ÷ (m_pesado/m_leve), p50 (notaK = 0) | ${n2(k.m3)} | 0,85–1,15 |`
      : `| a razão da M3 com as notas ligadas (informação; NÃO é a M3, que pede \`arcade.atributos.notaK=0\`) | ${n2(k.m3)} | — |`,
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
