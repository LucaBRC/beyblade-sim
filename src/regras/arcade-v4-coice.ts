// claude---(atributos-v4)
// T2 do Atributos v4, o coice por tipo e o rebote (spec rascunhos/relatorios/balanceamento-v4.md §3.2; só com arcade.atributos.modelo = 2). Recria o
// termo por ATK/DEF que a opcoes-j apagou do coice v3 e soma o rebote em quem bateu numa DEF alta. Só no disparo do par (o do arcade-coice.ts: uma vez
// por impacto, v_ap ≥ vmin); fora dele, nada (a moagem não empurra de novo). Na abertura do par (o 1º impacto confirmado, ou t < aberturaS), nada.
//   quem apanha (i, de j):  f_i = clamp(1 + kE·(ρ − 1), 0,5, 1,8),  ρ = 2·A_j/(A_j + D_i)
//   rebote de quem bateu:   r_i = clamp(1 + kR·(D_j − 1)·s_i, 1, 1,5),  s_i = clamp(c_i/vRef, 0, 1), c_i = a velocidade de i (antes do solver)
//                           na direção de j (a conta do fatorImpacto, arcade-triangulo.ts; vRef = o do triângulo)
//   Δv_i horizontal (do g.antes ao fim do solver) × f_i·r_i, uma vez por corpo no passo (o 1º par dele que dispara).
// Quem está numa janela de golpe com coice ≠ 1 fica fora (o golpe manda no empurrão; sem empilhar coice × f·r até 2,7; Crivo e maestro, 07-10).
// Roda no aplicarDano entre o disparosCoice e o confirmarV4 (antes de confirmar, o primeiroPar ainda diz se é a abertura). Só + − × ÷ e sqrt (regra 7).
import { v } from '../core/vec3.ts';
import type { Corpo } from '../sim/corpo.ts';
import type { RegrasArcade } from './arcade.ts';
import type { EstadoArcade } from './arcade-jogo.ts';
import { naAbertura } from './arcade-v4-choque.ts';
import { fatoresDe } from './arcade-golpes.ts';

/** As chaves do T2 (arcade.v4.coice.*). */
export interface ParamsCoiceV4 { readonly kE: number; readonly kR: number }
/** o 1º valor de cada varredura da spec (§3.2: kE {1, 2}, kR {0,5, 1}) */
export const PADRAO_COICE_V4: ParamsCoiceV4 = { kE: 1, kR: 0.5 };

const preso = (x: number, a: number, b: number): number => (x < a ? a : x > b ? b : x);

/** o empurrão por tipo em quem apanha: A do outro (j) contra a D de quem apanha (i) */
export const fatorTipo = (kE: number, atkJ: number, defI: number): number => preso(1 + kE * ((2 * atkJ) / (atkJ + defI) - 1), 0.5, 1.8);
/** o rebote em quem bateu (i) numa DEF (j): `c`, a velocidade de i na direção de j antes do solver (m/s); `vRef` do triângulo */
export const fatorRebote = (kR: number, defJ: number, c: number, vRef: number): number =>
  preso(1 + kR * (defJ - 1) * preso(c / vRef, 0, 1), 1, 1.5);

/** a velocidade horizontal de i (antes do solver) na direção do centro de j; 0 sem ela ou com os centros juntos */
function rumo(a: { x: number; z: number } | null | undefined, pi: Corpo, pj: Corpo): number {
  const dx = pj.p.x - pi.p.x, dz = pj.p.z - pi.p.z, d = Math.sqrt(dx * dx + dz * dz);
  return !a || d === 0 ? 0 : (a.x * dx + a.z * dz) / d;
}

/** Depois do disparosCoice, antes do confirmarV4: o f·r no Δv horizontal de cada corpo dos pares que disparam. Sem o v4 ou sem disparos, nada.
 * `tick`: o do passo, para a janela de golpe (sem ele, o tick 0) */
export function coiceV4(
  corpos: readonly Corpo[], r: RegrasArcade, e: EstadoArcade, disparos: ReadonlySet<number> | null, t: number, tick = 0,
): void {
  const c4 = r.v4?.coice;
  if (!c4 || !disparos || disparos.size === 0) return;
  const n = corpos.length, g = e.golpes, vRef = r.triangulo?.vRef ?? 0.5, feito = new Set<number>();
  for (const chave of disparos) {
    if (naAbertura(r.v4!.choque, e.choqueV4, chave, t)) continue;
    const a = (chave - (chave % n)) / n, b = chave % n;
    for (const [i, j] of [[a, b], [b, a]] as const) {
      const ci = corpos[i] as Corpo, cj = corpos[j] as Corpo, v0 = g.antes[i];
      if (feito.has(i) || !v0) continue;
      feito.add(i);
      if (fatoresDe(g, i, tick).coice !== 1) continue; // o golpe com coice manda
      const atkJ = r.corpos?.[j]?.atk ?? 1, defI = r.corpos?.[i]?.def ?? 1, defJ = r.corpos?.[j]?.def ?? 1;
      const k = fatorTipo(c4.kE, atkJ, defI) * fatorRebote(c4.kR, defJ, rumo(v0, ci, cj), vRef);
      if (k !== 1) ci.v = v(v0.x + k * (ci.v.x - v0.x), ci.v.y, v0.z + k * (ci.v.z - v0.z));
    }
  }
}

/** os números do T2 no hash, marcados com −28 (dentro do bloco do −23) */
export const numerosCoiceV4 = (c: ParamsCoiceV4): number[] => [-28, c.kE, c.kR];
