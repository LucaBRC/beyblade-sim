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
  /** claude---(atributos-v4) informação (Lâmina/Crivo, 07-10): os ticks máximos, a fração do J em impactos > 6 ticks e a M2 fora da abertura */
  readonly ticksMax: number; readonly jLongos: number; readonly m2ForaAbertura: number;
  /** claude---(atributos-v4) T2: E_trans horizontal depois/antes no 1º tick, p50 e p99 (NaN sem o campo, nos JSON de antes) */
  readonly energia: readonly [number, number];
}

/** A abertura do T1 por rodada (par, semente): o 1º impacto com v_ap ≥ vmin (o primeiroPar do sim). O t < aberturaS fica a cargo de quem usa. */
export function aberturas(im: readonly Impacto[], p: ParamsChoqueV4): ReadonlySet<Impacto> {
  const abertura = new Set<Impacto>(), rodadas = new Set<string>();
  for (const i of [...im].sort((a, b) => a.t - b.t)) {
    const r = `${i.par}/${i.semente}`;
    if (!rodadas.has(r) && i.vAp >= p.vmin) { rodadas.add(r); abertura.add(i); }
  }
  return abertura;
}

/** claude---(atributos-v4) a meta da energia do T2 (Crivo, 07-10): o quantil `f` (p99; o p95 só confirma) do eRazao com o T2 ÷ o mesmo com
 * kE = kR = 0 (mesmas sementes e commit) ≤ 1,5, só onde o T2 age: v_ap ≥ vmin e fora da abertura (2ª crítica da janela 2). O choque deste sim já
 * converte giro em translação (eRazao ≫ 1 sem o T2), e abaixo do vmin a energia de antes é ~0 (o p99 de todos era um atípico). NaN sem dado */
export function energiaRelativa(com: readonly Impacto[], sem: readonly Impacto[], p: ParamsChoqueV4 = PADRAO_CHOQUE_V4, f = 0.99): number {
  const quantil = (im: readonly Impacto[]): number => {
    const ab = aberturas(im, p);
    return q(im.flatMap((i) => (i.eRazao === undefined || i.vAp < p.vmin || ab.has(i) || i.t < p.aberturaS ? [] : [i.eRazao])), f);
  };
  return quantil(com) / quantil(sem);
}

/** `p`: os números do T1 (fMax da varredura) para a faixa linear da M1a */
export function metricas(im: readonly Impacto[], p: ParamsChoqueV4 = PADRAO_CHOQUE_V4): Metricas {
  // claude---(atributos-v4) a faixa da M1a continua F em (fRef, fMax) com o clamp em fRef, mesmo com o piso ligado (Crivo, condição 3)
  const F = (i: Impacto): number => forcaCandidata({ ...p, piso: 0 }, i.ma / 1000, i.mb / 1000, i.vAp);
  const naFaixa = im.filter((i) => F(i) > p.fRef && F(i) < p.fMax);
  // claude---(atributos-v4) a M1a medida (pedido do revisor): o 1º tick chegou ao teto que a lei daria, j1 ≥ 0,95·F·dt.
  // A abertura sai do NUMERADOR (o denominador fica com todos): lá o teto é o fAbertura, o mesmo de hoje, e contar o impacto como "a lei segurou"
  // daria crédito ao teto do v3 (Crivo, 07-10: +4,4 a +5,3 pp no v3.json). Abertura = o 1º impacto da rodada com v_ap ≥ vmin (no sim, o primeiroPar
  // marca o 1º disparo confirmado, que pede v_ap ≥ vmin) ou t < aberturaS. Uma rodada = (par, semente), um par só de beys.
  const abertura = aberturas(im, p), fora = (i: Impacto): boolean => !abertura.has(i) && !(i.t < p.aberturaS);
  const segurou = naFaixa.filter((i) => fora(i) && i.j1 >= 0.95 * F(i) * DT).length;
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
    // claude---(atributos-v4) informação: o choque encostado (ticks máximos, J em impactos > 6 ticks) e a M2 sem a abertura (a meta segue sobre todos)
    ticksMax: im.reduce((x, i) => Math.max(x, i.ticks), 0),
    energia: [q(im.flatMap((i) => (i.eRazao === undefined ? [] : [i.eRazao])), 0.5), q(im.flatMap((i) => (i.eRazao === undefined ? [] : [i.eRazao])), 0.99)],
    jLongos: im.filter((i) => i.ticks > 6).reduce((x, i) => x + jTotal(i), 0) / Math.max(1e-12, js.reduce((x, y) => x + y, 0)),
    m2ForaAbertura: q(im.filter(fora).map((i) => i.j1), 0.9) / q(im.filter(fora).map((i) => i.j1), 0.5),
  };
}

/** `m3Vale`: a rodada teve ATK = DEF = STA (`arcade.atributos.notaK` = 0); sem isso a M3 sai rotulada, não como a métrica */
// claude---(atributos-v4) `ref`: os impactos da mesma medida com kE = kR = 0 (--ref), para a meta relativa da energia
export function resumir(
  im: readonly Impacto[], titulo: string, p: ParamsChoqueV4 = PADRAO_CHOQUE_V4, m3Vale = false, ref?: readonly Impacto[],
): string {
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
    `| impactos com J do 2º tick em diante > 1,5× o 1º | ${(100 * k.restoAcima).toFixed(0)}% | — |`,
    `| ticks máximos num impacto; fração do J em impactos > 6 ticks (o choque encostado) | ${k.ticksMax}; ${(100 * k.jLongos).toFixed(1)}% | informação |`,
    `| M2 fora da abertura: j1 p90/p50 sem a abertura | ${n2(k.m2ForaAbertura)} | informação (a meta é sobre todos) |`,
    // claude---(atributos-v4) a medida de energia do T2 (spec §6, passo 4, (g); pedido da Lâmina): se o p99 passar de ~1,5, prender f·r
    `| energia: E_trans horizontal depois/antes no 1º tick, p50 / p99 (informação; > 1 sem o T2, o giro vira translação) | ${n2(k.energia[0])}`
      + ` / ${n2(k.energia[1])} | — |`,
    `| **energia do T2**: p99 (p95) com o T2 ÷ com kE = kR = 0 (--ref), v_ap ≥ vmin e fora da abertura | ${
      ref ? `${n2(energiaRelativa(im, ref, p))} (${n2(energiaRelativa(im, ref, p, 0.95))})` : '— (sem --ref)'} | **≤ 1,5** |`, '',
    // claude---(atributos-v4) (Crivo, 07-10) o "segurou" por faixa de v_ap: o teto segura nos rápidos? Se não, fMax e k > 1 são alavancas mortas
    '| aproximação (m/s) | impactos | J p50 (mN·s) | segurou: j1 ≥ 0,95·F·dt, fora da abertura |', '|---|--:|--:|--:|',
    ...faixas.map(([a, b]) => {
      const f = im.filter((i) => i.vAp >= a && i.vAp < b), ab = aberturas(im, p), fo = f.filter((i) => !ab.has(i) && !(i.t < p.aberturaS));
      const seg = fo.filter((i) => i.j1 >= 0.95 * forcaCandidata(p, i.ma / 1000, i.mb / 1000, i.vAp) * DT).length;
      const nome = a < -1 ? '< ' + b : b > 1 ? '> ' + a : a + '–' + b;
      return `| ${nome} | ${f.length} | ${mN(q(f.map(jTotal), 0.5))} | ${fo.length ? `${((100 * seg) / fo.length).toFixed(0)}% de ${fo.length}` : '—'} |`;
    }), '',
    // claude---(atributos-v4) por par: só informação (~56 impactos por par; o p90 de 56 pontos é ruidoso)
    '| par (informação) | impactos | M1a medida | M2 (j1) | M1b |', '|---|--:|--:|--:|--:|',
    ...[...new Set(im.map((i) => i.par))].sort((x, y) => x - y).map((par) => {
      const kp = metricas(im.filter((i) => i.par === par), p);
      return `| ${par} | ${kp.n} | ${(100 * kp.m1aSegurou).toFixed(0)}% | ${n2(kp.m2j1)} | ${n2(kp.m1b.b)} |`;
    }), '',
  ].join('\n');
}
