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

// claude---(firmeza-cone) só o EXCESSO: o L é puxado até o cone natural da ponta, não até a vertical. Puxar até a vertical
// estacionava a batalha (é a inclinação do cone que faz o bey andar e desenhar a flor). O cone da ponta plana assenta em
// sen θ* = (I1/I3)·a/l (nota nutação, medido 4,2–4,7°); a firmeza só age acima de θ* + MARGEM. Pedido do dono (03-10-2026):
// "cambaleando sempre e não volta".
/** Folga acima do cone natural, como sen e cos de 3° (literais: a sim não usa trigonometria, regra 7). */
export const SEN_MARGEM = 0.052335956242943835, COS_MARGEM = 0.9986295347545738;

/** sen do limite θ* + 3° do corpo (θ* do cone da ponta atual); 1 se a geometria não define cone. */
export function senLimite(c: Corpo): number {
  const { I1, I3, l, ponta } = c.spec;
  if (!(I3 > 0) || !(l > 0)) return 1;
  const s = Math.min(1, (I1 / I3) * ponta.raio / l), co = Math.sqrt(1 - s * s);
  return Math.min(1, s * COS_MARGEM + co * SEN_MARGEM);
}

/** Puxa o L de um corpo, por um passo, até o limite do cone (θ* + 3°) com a firmeza f (1/s). Abaixo do limite, nada. */
export function firmar(c: Corpo, f: number, dt: number): void {
  const L = c.L, n = len(L);
  if (n === 0) return;
  const h = Math.sqrt(L.x * L.x + L.z * L.z), sLim = senLimite(c);
  if (h <= sLim * n) return; // dentro do cone natural: a física decide
  const w = Math.abs(giro(c));
  const a = f * (w < OMEGA_REF ? w / OMEGA_REF : 1) * dt;
  const cLim = Math.sqrt(1 - sLim * sLim), k0 = (sLim * n) / h; // alvo: o mesmo azimute, na borda do cone
  const ax = L.x * k0, az = L.z * k0, ay = (L.y >= 0 ? 1 : -1) * cLim * n;
  const x = L.x + a * (ax - L.x), y = L.y + a * (ay - L.y), z = L.z + a * (az - L.z);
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
