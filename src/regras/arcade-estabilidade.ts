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
import { cross, dot, len, scale, v } from '../core/vec3.ts';
import { mul, normalize } from '../core/quat.ts'; // claude---(firmeza-eixo)
import { eixo } from '../sim/corpo.ts'; // claude---(firmeza-eixo)
import type { Corpo } from '../sim/corpo.ts';
import { giro } from '../sim/corpo.ts';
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

// claude---(firmeza-eixo) só a ponta plana (flat, borracha) tem esse cone: na de esfera (bola, afiada) o apoio anda R·senθ e o
// senθ cancela, então o pião sobe até 0° sozinho (Jellett; vault fisica/nutacao). Com o limite da plana nela, a firmeza
// segurava o Ray Unicorno D125CS em pé e parado (medido, 12 rodadas: inclinação p50 4,7°, velocidade p50 0,02 m/s;
// sem firmeza 0,05 m/s). Ele: "vc estragou o comportamento do ray stryker" (04-10-2026). Na esfera, a física decide.
/** sen do limite θ* + 3° do corpo (θ* do cone da ponta plana atual); 1 (sem limite) na ponta de esfera ou sem geometria. */
export function senLimite(c: Corpo): number {
  const { I1, I3, l, ponta } = c.spec;
  if (ponta.forma === 'bola' || ponta.forma === 'afiada') return 1;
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

// claude---(firmeza-eixo) o cambaleio que ele vê nos Pegasus (03-10-2026, "cambaleiam até mais do que antes") é o eixo
// girando em volta do L a I3·ω/I1 (~135 Hz) a 3–4°: a borda da ponta plana rola como um disco de Euler e o contato
// rígido de ponto único não amortece isso (vault: fisica/nutacao, frente 2). Medido (rascunho _cambaleio2, giro > 350
// rad/s): ângulo eixo × L do Storm 0,7° sem firmeza e 3,2° com; Galaxy 3,2–4,6° com ou sem. A firmeza mexe só no L e
// o deixa na borda do cone, onde a borda rola. Esta regra gira o CORPO (q) para a direção do L, com o L fixo: a energia
// ½·L·I⁻¹·L só cai (I3 > I1, o mínimo é o eixo alinhado ao L), o |L| fica e o giro em torno do eixo sobe no máximo
// 1 − cos do ângulo (0,2% a 3,2°). É o papel do atrito distribuído da face, que o modelo de ponto único não tem.
// Rotação: q_frac = normalizar(1 + a·(eixo × L̂)/(1 + eixo·L̂)) ≈ a da menor rotação eixo → L̂ (nlerp a partir da
// identidade; só + − × ÷ e sqrt, regra 7).
// claude---(cambaleio-folga) o dono (04-10-2026): com o alinhamento sempre ligado "os outros beyblades ficaram meio duros" e
// a ideia dele: "o jogo identificasse o cambaleio e aplicasse uma força contrária de propósito pra fazer o beyblade
// voltar". Medido (diag/cambaleio/folga.ts, contra o Flame Libra): com 100/s sempre, o L-Drago Destroy ia de 0,21 a 0,77 m/s
// e grudava na borda. Opção (toggle `arcade.estabilidade.folga`, graus; 0 = desligada, como antes): a regra só age no EXCESSO
// acima de uma folga de cambaleio: abaixo dela, a física livre; acima, gira o eixo para o L só o quanto passou, à taxa k.
// O L continua fixo e a energia só cai (atrito interno).

/** Gira o corpo, por um passo, para trazer o eixo ao L à taxa k (1/s); com senFolga > 0, só até essa folga (sen do ângulo). O L não muda. */
export function alinhar(c: Corpo, k: number, dt: number, senFolga = 0): void {
  const n = len(c.L);
  if (n === 0) return;
  const s = dot(eixo(c), c.L) >= 0 ? 1 : -1; // giro esquerdo: o L aponta contra o eixo; alinhar ao −L̂
  const Lh = scale(c.L, s / n), e = eixo(c), d = dot(e, Lh);
  if (d >= 1 - 1e-15 || d <= -1 + 1e-9) return; // já alinhado (ou oposto: não acontece com o sinal acima)
  const ax = cross(e, Lh);
  let a = Math.min(1, k * dt);
  if (senFolga > 0) { // claude---(cambaleio-folga)
    const sen = len(ax);
    if (sen <= senFolga) return; // dentro da folga: a física decide
    a = a * (sen - senFolga) / sen; // só o excesso
  }
  const m = a / (1 + d);
  c.q = normalize(mul(normalize({ x: ax.x * m, y: ax.y * m, z: ax.z * m, w: 1 }), c.q));
}

/** Depois do passo, em todo corpo ativo. Sem firmeza e sem amortecimento (null ou 0), nada. */
export function firmarEixos(corpos: readonly Corpo[], regras: RegrasArcade, dt: number): void {
  const f = regras.firmeza, k = regras.amortecimento; // claude---(firmeza-eixo) amortecimento
  if ((f === null || f === 0) && (k === null || k === 0)) return;
  for (const c of corpos) if (c.ativo) {
    if (f !== null && f !== 0) firmar(c, f, dt);
    if (k !== null && k !== 0) alinhar(c, k, dt, regras.senFolga ?? 0); // claude---(firmeza-eixo) claude---(cambaleio-folga)
  }
}
