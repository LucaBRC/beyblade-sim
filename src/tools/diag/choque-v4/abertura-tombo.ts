// claude---(atributos-v4)
// Duas leituras da janela 2 (spec rascunhos/relatorios/balanceamento-v4.md, plano de medidas), só sobre números que o trabalhador já grava:
// - A2, o ring-out na abertura (M8, 1ª parte): a fração das rodadas que acabam em ring-out nos primeiros `janela` s (2 s), com a rodada indo até o fim
//   (o --abertura do medir.ts põe os segundos no teto do duelo); e o ring-out em todos os fins. Alvo: ≤ 10% / 20–35% (§4, M8).
// - a energia do tombo (nota (b) do Crivo: o T3 amplifica o ΔL horizontal até 2,24×). Por impacto, no 1º tick, para cada corpo:
//   θ = |ΔL horizontal| / |L de antes| (rad; o chute de inclinação, θ ≈ ΔL_h/|L|, arcade-equilibrio.ts) e |L depois| / |L de antes| (> 1 = o choque
//   criou giro). Fica o maior dos dois corpos. Meta relativa, como a do T2: o p99 com a regra ÷ o p99 da referência (--ref), mesmas sementes e commit.
// - o g do T3 (2ª crítica da janela 2): o fator que o equilibrar aplicou ao ΔL horizontal no 1º tick, fatorEquilibrio(β_I, |L_i|, |L_j|) ×
//   fatorDefesa(kD, DEF_i), com o L fotografado antes do solver, preso no gMax. Régua (Crivo, 2ª rodada): a fração de impactos com o g no teto
//   (o cru passou do gMax) ≤ 5%; o p99 do g e a fração g > 1 são informação.
import type { Vec3 } from '../../../core/vec3.ts';
import type { RegrasArcade } from '../../../regras/arcade.ts';
import { fatorEquilibrio } from '../../../regras/arcade-equilibrio.ts';
import { fatorDefesa, gPreso } from '../../../regras/arcade-v4-tombo.ts';

/** o que a A2 lê de cada rodada */
export interface FimRodada { readonly ringOut: boolean; readonly tFim?: number }

export interface Abertura { readonly n: number; readonly cedo: number; readonly ringOut: number; readonly semFim: number }

/** `janela` em s; rodada sem tFim (cortada pelos segundos da medida) conta em `semFim` */
export function abertura(rodadas: readonly FimRodada[], janela = 2): Abertura {
  const n = Math.max(1, rodadas.length);
  return {
    n: rodadas.length, cedo: rodadas.filter((r) => r.ringOut && r.tFim !== undefined && r.tFim <= janela).length / n,
    ringOut: rodadas.filter((r) => r.ringOut).length / n, semFim: rodadas.filter((r) => r.tFim === undefined).length,
  };
}

const normaH = (x: number, z: number): number => Math.sqrt(x * x + z * z);
const norma = (L: Vec3): number => Math.sqrt(L.x * L.x + L.y * L.y + L.z * L.z);

/** o tombo do 1º tick de um impacto: o maior θ e a maior razão |L| depois/antes entre os corpos (0 e 1 sem giro) */
export function tomboDoTick(antes: readonly Vec3[], depois: readonly Vec3[]): { readonly tombo: number; readonly lRazao: number } {
  let tombo = 0, lRazao = 0;
  antes.forEach((a, i) => {
    const d = depois[i] as Vec3, n0 = norma(a);
    if (n0 === 0) return;
    tombo = Math.max(tombo, normaH(d.x - a.x, d.z - a.z) / n0);
    lRazao = Math.max(lRazao, norma(d) / n0);
  });
  return { tombo, lRazao: lRazao || 1 };
}

/** o maior g do tick entre os 2 primeiros corpos (o par do diag), preso no gMax como no equilibrar, e se o cru passou do teto; `fotos` = os L de
 * antes do solver (o instantâneo), senão `reserva`. Sem a regra, g 1 */
export function gDoTick(r: RegrasArcade, fotos: readonly (Vec3 | null)[], reserva: readonly Vec3[]): { readonly g: number; readonly noTeto: boolean } {
  const q2 = r.equilibrio, gMax = r.v4?.tombo?.gMax;
  if (!q2) return { g: 1, noTeto: false };
  const L = [0, 1].map((i) => norma(fotos[i] ?? (reserva[i] as Vec3))), kD = r.v4?.tombo?.kD ?? 0;
  const g = (i: number): number => fatorEquilibrio(q2.inclinacao, L[i]!, L[1 - i]!) * fatorDefesa(kD, r.corpos?.[i]?.def ?? 1);
  const cru = Math.max(g(0), g(1));
  return { g: gPreso(cru, gMax), noTeto: gMax !== undefined && cru > gMax };
}

const q = (v: readonly number[], p: number): number => {
  const s = [...v].sort((x, y) => x - y); return s.length ? s[Math.min(s.length - 1, Math.round(p * (s.length - 1)))]! : NaN;
};
const n3 = (x: number): string => (Number.isFinite(x) ? x.toFixed(3) : '—');
/** a célula da fração no teto (o triângulo usa a mesma) */
export const linhaTeto = (noTeto: number, n: number): string => (n ? `${((100 * noTeto) / n).toFixed(1)}% (${noTeto} de ${n})` : '—');

/** por impacto, o que a energia do tombo lê (ausente nos JSON de antes) */
export interface ImpactoTombo { readonly tombo?: number; readonly lRazao?: number; readonly g?: number; readonly noTeto?: boolean }
const valores = (im: readonly ImpactoTombo[], k: 'tombo' | 'lRazao' | 'g'): number[] => im.flatMap((i) => (i[k] === undefined ? [] : [i[k]!]));

/** as linhas do .md: a A2 e a energia do tombo (com `ref`, as razões dos p99) */
export function linhasAberturaTombo(rodadas: readonly FimRodada[], im: readonly ImpactoTombo[], ref?: readonly ImpactoTombo[], janela = 2): string[] {
  const a = abertura(rodadas, janela), p99 = (x: readonly ImpactoTombo[], k: 'tombo' | 'lRazao' | 'g'): number => q(valores(x, k), 0.99);
  const gs = valores(im, 'g'), comG = im.filter((i) => i.noTeto !== undefined);
  const rel = (k: 'tombo' | 'lRazao'): string => (ref ? n3(p99(im, k) / p99(ref, k)) : '— (sem --ref)');
  return [
    '| A2 e energia do tombo (janela 2) | valor | alvo |', '|---|--:|---|',
    `| **A2**: ring-out nos primeiros ${janela} s (fração das rodadas) | ${(100 * a.cedo).toFixed(1)}% de ${a.n} | **≤ 10%** (M8) |`,
    `| ring-out em todos os fins | ${(100 * a.ringOut).toFixed(1)}% | 20–35% (M8) |`,
    `| rodadas cortadas pelos segundos da medida (sem fim; com --abertura, 0) | ${a.semFim} | 0 para a A2 valer |`,
    `| tombo: θ = |ΔL_h|/|L| no 1º tick, maior dos 2 corpos, p50 / p99 (rad) | ${n3(q(valores(im, 'tombo'), 0.5))} / ${n3(p99(im, 'tombo'))} | — |`,
    `| tombo: |L| depois/antes no 1º tick, maior dos 2, p50 / p99 | ${n3(q(valores(im, 'lRazao'), 0.5))} / ${n3(p99(im, 'lRazao'))} | — |`,
    `| **energia do tombo**: p99 do θ ÷ p99 da referência (--ref); p99 de |L| depois/antes ÷ o da referência | ${rel('tombo')}; ${rel('lRazao')}`
      + ' | informação (a meta é a do g) |',
    `| **g do T3 no teto**: fração dos impactos com o g cru acima do gMax | ${linhaTeto(comG.filter((i) => i.noTeto).length, comG.length)} | **≤ 5%** |`,
    `| g do T3 no 1º tick (preso; o maior dos 2): p99; fração g > 1 | ${n3(p99(im, 'g'))}; `
      + `${(100 * gs.filter((x) => x > 1).length / Math.max(1, gs.length)).toFixed(0)}% | informação |`, '',
  ];
}
