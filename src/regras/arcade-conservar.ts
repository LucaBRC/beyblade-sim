// claude---(ganho-giro)
// Conservação de energia na devolução do giro bey × bey (toggle `arcade.giro.conservar`, desligado por padrão).
// Por quê (diagnóstico src/tools/diag/ganho-giro/energia.ts): a devolução de arcade-contatos.ts (`devolver`) paga ao corpo que
// PERDEU giro no ponto (1 − giroPancada) da perda bruta, sem olhar o que o outro corpo ganhou nem os outros pontos do tick.
// Em giros opostos (L-Drago × Pegasus) o atrito do contato é um torque de mesmo sentido nos dois: um perde |giro|, o outro
// GANHA (transferência, não dissipação). Devolver a perda de quem perdeu, deixando o ganho de quem ganhou, cria giro: a
// energia do par sobe no tick (medido: até +0,03 J por choque, com o solver puro sempre ≤ 0).
// A regra: a devolução vale só até a energia (translação + rotação) dos corpos voltar à que eles tinham ANTES do solver.
// Os corpos só mudam o L ao longo do próprio eixo na devolução (ΔL = Δ·eixo), então E(λ) com a devolução escalada por λ é
// uma parábola: c0 + c1·λ + c2·λ², c2 ≥ 0. Acha-se o maior λ ∈ [0, 1] com E(λ) ≤ E_antes (só + − × ÷ e sqrt).
import { add, dot, scale } from '../core/vec3.ts';
import type { Vec3 } from '../core/vec3.ts';
import type { Corpo } from '../sim/corpo.ts';
import { inversaInercia } from '../sim/corpo.ts';

/** J: ½ m v² + ½ L·I⁻¹L com o L dado (translação do corpo + rotação) */
export const energiaCom = (c: Corpo, L: Vec3): number => 0.5 * c.spec.massa * dot(c.v, c.v) + 0.5 * dot(L, inversaInercia(c, L));

/** J: a energia cinética total dos corpos ativos (o orçamento que a devolução não pode passar) */
export const energiaTotal = (corpos: readonly Corpo[]): number => corpos.reduce((s, c) => (c.ativo ? s + energiaCom(c, c.L) : s), 0);

/**
 * `antes[i]` = L do corpo i antes da devolução; c.L = depois (cheia). Escala a devolução por λ para a energia total
 * não passar de `orcamento` (a de antes do solver); devolve λ. Se nem λ = 0 cabe (o solver sozinho passou), λ = 0.
 */
export function limitarDevolucao(corpos: readonly Corpo[], antes: readonly Vec3[], orcamento: number): number {
  let c0 = 0, c1 = 0, c2 = 0;
  const delta = corpos.map((c, i) => add(c.L, scale(antes[i] as Vec3, -1)));
  corpos.forEach((c, i) => {
    if (!c.ativo) return;
    const L0 = antes[i] as Vec3, d = delta[i] as Vec3, Id = inversaInercia(c, d);
    c0 += energiaCom(c, L0); c1 += dot(d, inversaInercia(c, L0)); c2 += 0.5 * dot(d, Id);
  });
  let lambda = 1;
  if (c0 + c1 + c2 > orcamento) { // cheia não cabe: raiz positiva de c2·λ² + c1·λ + (c0 − orçamento) = 0
    const folga = c0 - orcamento, disc = c1 * c1 - 4 * c2 * folga;
    lambda = c2 > 0 && folga <= 0 && disc >= 0 ? (-c1 + Math.sqrt(disc)) / (2 * c2) : 0;
    lambda = lambda < 0 ? 0 : lambda > 1 ? 1 : lambda;
  }
  if (lambda < 1) corpos.forEach((c, i) => { if (c.ativo) c.L = add(antes[i] as Vec3, scale(delta[i] as Vec3, lambda)); });
  return lambda;
}

// claude---(teto-devolucao) o dono viu (05-10-2026, Rock Leone × Storm Pegasus v2, semente 153359) os dois beys GANHAREM giro
// parados no centro. Medido (diag/diagnostico-batalhas/ganho-ponta.ts): sem contato bey × bey, o |L| do Storm sobe 3,4% em 2 s. A
// devolução da ponta paga (1 − fator) do torque axial que o contato do chão aplicou; com o eixo firme (alinhar gira o corpo para o L
// a cada passo), a ponta raspa e esse torque passa do que o |L| perde de fato (sem a devolução, −28% em 2 s; com ela, +3,4%).
// A regra: a devolução só repõe perda. Por corpo, o |L| final fica até max(|L| no começo do passo, |L| que o solver deixou).
/** `inicio[i]` = L antes do solver, `sem[i]` = L depois do solver e antes das devoluções; c.L = com elas. Escala a devolução de
 * cada corpo (só ao longo do eixo, ΔL = c.L − sem) para |L| não passar do alvo: |sem + λΔ|² = alvo², a raiz em [0, 1]. */
export function limitarGiro(corpos: readonly Corpo[], inicio: readonly Vec3[], sem: readonly Vec3[]): void {
  corpos.forEach((c, i) => {
    const L0 = inicio[i] as Vec3, Ls = sem[i] as Vec3, d = add(c.L, scale(Ls, -1));
    const alvo2 = Math.max(dot(L0, L0), dot(Ls, Ls)), a = dot(d, d);
    if (!c.ativo || a === 0 || dot(c.L, c.L) <= alvo2) return;
    const b = 2 * dot(Ls, d), cc = dot(Ls, Ls) - alvo2, disc = b * b - 4 * a * cc;
    const l = disc >= 0 ? (-b + Math.sqrt(disc)) / (2 * a) : 0;
    c.L = add(Ls, scale(d, l < 0 ? 0 : l > 1 ? 1 : l));
  });
}
