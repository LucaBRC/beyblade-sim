// claude---(balanceamento-v3)
// Alavanca de balanceamento do Arcade (toggle `arcade.equilibrio`, 0 = desligado = o jogo de hoje). Por quê (docs/agentes/nuvem/
// balanceamento-diag-resultado.md §4): com o mesmo giro de lançamento o bey pesado tem mais momento angular e, no choque, o leve é
// jogado mais longe (Δv ∝ 1/m) e inclina mais (θ ≈ ΔL_h/|L|, |L| = I3·ω): é a inclinação que faz o leve perder giro pela ponta.
// O handicap no dano não alcança isso. Esta regra age na própria causa, por PROPRIEDADE do bey (massa e |L|), nunca por nome:
//   recuo (β_r):      o Δv horizontal que o corpo i toma no choque × f, f = 1 + β_r·(m_i − m_j)/(m_i + m_j)
//   inclinação (β_i): o ΔL horizontal que o corpo i toma no choque × g, g = 1 + β_i·(|L_i| − |L_j|)/(|L_i| + |L_j|)
// f e g presos em [0,4; 1,6]: o leve apanha menos (e o pesado mais), com f_i + f_j = 2. Massas e |L| iguais: nada muda.
//   elástico (κ, teto): o "teto de vantagem" do duelo. Cada corpo ativo compara o giro com o dos outros: se passa de (1 + teto) vezes o giro
//   médio deles, perde |L|·κ·(razão − 1 − teto)·dt por passo (até tudo). Sem vantagem acima do teto, nada. É a regra que comprime o 100–0 de
//   qualquer origem (a vantagem de giro do pesado, a ponta, o contorno), ao custo de achatar o valor de quem joga melhor (decisão do dono).
// O L e a velocidade de antes do solver são fotografados no tick (fora do hash). Só + − × ÷ (regra 7).
import { scale, v } from '../core/vec3.ts';
import type { Vec3 } from '../core/vec3.ts';
import type { Corpo } from '../sim/corpo.ts';
import { giro } from '../sim/corpo.ts';
import type { RegrasArcade } from './arcade.ts';
import type { ParComImpulso } from './arcade-jogo.ts';
import { fatorDefesa, gPreso } from './arcade-v4-tombo.ts'; // claude---(atributos-v4) T3

/** v e L de cada corpo logo antes do solver (só enche com a regra ligada; fora do hash). */
export interface InstantaneoEquilibrio { readonly v: (Vec3 | null)[]; readonly L: (Vec3 | null)[] }
export const novoInstantaneo = (n: number): InstantaneoEquilibrio => ({ v: new Array<Vec3 | null>(n).fill(null), L: new Array<Vec3 | null>(n).fill(null) });

const preso = (f: number): number => (f < 0.4 ? 0.4 : f > 1.6 ? 1.6 : f);
/** 1 + β·(a − b)/(a + b), preso. 1 com β = 0 ou a + b = 0. */
export const fatorEquilibrio = (beta: number, a: number, b: number): number => (beta === 0 || a + b === 0 ? 1 : preso(1 + (beta * (a - b)) / (a + b)));
const norma = (L: Vec3): number => Math.sqrt(L.x * L.x + L.y * L.y + L.z * L.z);

/** O teto de vantagem (elástico): depois do solver, o corpo que passa de (1 + teto) × o giro médio dos outros perde giro. Sem a regra, nada. */
export function elastico(corpos: readonly Corpo[], r: RegrasArcade, dt: number): void {
  const q = r.equilibrio;
  if (!q || q.elastico === 0) return;
  const ws = corpos.map((c) => (c.ativo ? Math.abs(giro(c)) : 0));
  const total = ws.reduce((a, b) => a + b, 0), n = ws.filter((w) => w > 0).length;
  if (n < 2) return;
  corpos.forEach((c, i) => {
    const w = ws[i] as number;
    if (w === 0) return;
    const media = (total - w) / (n - 1), x = w / media - 1 - q.tetoElastico;
    if (x > 0) c.L = scale(c.L, 1 - Math.min(1, q.elastico * x * dt));
  });
}

/** Antes do solver: guarda v e L dos corpos ativos. Sem a regra, nada. */
export function fotografar(r: RegrasArcade, corpos: readonly Corpo[], s: InstantaneoEquilibrio): void {
  if (!r.equilibrio) return;
  corpos.forEach((c, i) => { s.v[i] = c.ativo ? c.v : null; s.L[i] = c.ativo ? c.L : null; });
}

/** Depois do solver: reescala o Δv e o ΔL horizontais de cada corpo em choque (o 1º par dele no passo). Sem a regra, nada. */
export function equilibrar(
  corpos: readonly Corpo[], r: RegrasArcade, s: InstantaneoEquilibrio, pares: readonly ParComImpulso[], impulsos: readonly number[]
): void {
  const q = r.equilibrio;
  if (!q) return;
  const feito = new Set<number>(), kD = r.v4?.tombo?.kD ?? 0; // claude---(atributos-v4) T3: sem o v4, kD = 0 e o fator da DEF é 1 exato
  for (const p of pares) {
    let jn = 0;
    for (let k = p.inicio; k < p.fim; k++) jn += impulsos[k] as number;
    if (jn <= 0) continue;
    for (const [i, j] of [[p.i, p.j], [p.j, p.i]] as const) {
      const c = corpos[i] as Corpo, o = corpos[j] as Corpo, v0 = s.v[i], L0 = s.L[i], Lo = s.L[j];
      if (feito.has(i) || !v0 || !L0 || !Lo) continue;
      feito.add(i);
      const f = fatorEquilibrio(q.recuo, c.spec.massa, o.spec.massa);
      // claude---(atributos-v4) T3: × clamp(1 − kD·(DEF − 1), 0,6, 1,4); a DEF é o multiplicador do corpo (1 sem atributos)
      // claude---(atributos-v4) preso no gMax do v4 (sem o v4, sem teto: o v3 fica bit a bit)
      const g = gPreso(fatorEquilibrio(q.inclinacao, norma(L0), norma(Lo)) * fatorDefesa(kD, r.corpos?.[i]?.def ?? 1), r.v4?.tombo?.gMax);
      if (f !== 1) c.v = v(v0.x + f * (c.v.x - v0.x), c.v.y, v0.z + f * (c.v.z - v0.z));
      if (g !== 1) c.L = { x: L0.x + g * (c.L.x - L0.x), y: c.L.y, z: L0.z + g * (c.L.z - L0.z) };
    }
  }
}
