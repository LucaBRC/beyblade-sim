// claude---(arcade-feel)
// Regra arcade de estabilidade (contrato em arcade.ts): a firmeza. O dono jogou e achou que o bey inclina e balança demais.
// Medida (src/tools/diag/arcade-feel/inclinacao.ts, 03-10-2026): a inclinação vem do lançamento (10° ± 3°) e quase não
// amortece em 10 s; a nutação fica ~0, então o balanço é a precessão de um L inclinado. Por isso a regra gira o L, não o
// corpo: L' = normalizar(L + a·(s·|L|·ŷ − L))·|L|, com a = firmeza·min(1, |giro|/ω_ref)·dt e s o sinal de L·ŷ (o bey de
// giro direito tem L para baixo: puxar para +ŷ o viraria). É um torque τ = ΔL/dt no plano de L e ŷ apontando para a
// vertical, e o L de um giroscópio segue o torque (dL/dt = τ); um torque perpendicular a esse plano (o ŷ × eixo de uma
// mola) só faria o bey precessar. O eixo acompanha o L sozinho no fluxo livre: a nutação gira a ~I3·ω/I1 (~10³ rad/s),
// muito mais rápido que a firmeza. |L| fica (o giro não muda), e a taxa cai com o giro: no fim da vida o bey tomba como antes.
// Para θ pequeno, θ cai como e^(−a/dt · t). Só + − × ÷ e sqrt (regra 7).
import { len, v } from '../core/vec3.ts';
import type { Corpo } from './corpo.ts';
import { giro } from './corpo.ts';
import type { RegrasArcade } from './arcade.ts';

/** rad/s: a firmeza age inteira acima disso e cai em linha reta até zero abaixo. O lançamento dá ~510 rad/s e o giro
 * cai a ~370 aos 10 s (medida acima): com 300, a firmeza é cheia no começo da batalha, quando a inclinação incomoda,
 * e some no fim da vida (a 60 rad/s, 20%). */
export const OMEGA_REF = 300;

/** Gira o L de um corpo para a vertical por um passo, com a firmeza f (1/s). */
export function firmar(c: Corpo, f: number, dt: number): void {
  const L = c.L, n = len(L);
  if (n === 0) return;
  const w = Math.abs(giro(c));
  const a = f * (w < OMEGA_REF ? w / OMEGA_REF : 1) * dt;
  const alvoY = L.y >= 0 ? n : -n;
  const x = L.x - a * L.x, y = L.y + a * (alvoY - L.y), z = L.z - a * L.z;
  const m = Math.sqrt(x * x + y * y + z * z);
  if (m === 0) return;
  const k = n / m;
  c.L = v(x * k, y * k, z * k);
}

/** Depois do passo, em todo corpo ativo. Sem firmeza (null ou 0), nada. */
export function firmarEixos(corpos: readonly Corpo[], regras: RegrasArcade, dt: number): void {
  const f = regras.firmeza;
  if (f === null || f === 0) return;
  for (const c of corpos) if (c.ativo) firmar(c, f, dt);
}
