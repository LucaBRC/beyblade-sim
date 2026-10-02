// claude---(sim-ponta-solta)
// Ponta solta (ES), modelo quase estático: a ponta gira num eixo interno e tem inércia desprezível
// (~1 g, ~4 mm de raio), então o torque de giro que chega ao corpo é o menor entre o do chão
// (μ·N·raioGiro) e o do eixo (μi·N·raioInterno). No laço de impulsos isso vira um raio de giro
// efetivo: min(μ·raioGiro, μi·raioInterno)/μ. Divergência da spec registrada no plano 1B.
// claude---(contensou) o raioGiro do chão é a·M̂(u) (contensou.ts), com u do giro do corpo, não da ponta solta.

import type { PontaSpec } from './bey-spec.ts';

// claude---(contensou) com Contensou o raio de giro do chão muda a cada tick (a·M̂(u)); o eixo vira um teto
/** Teto do raio de giro efetivo que o eixo interno impõe: μi·raioInterno/μ (Infinity se a ponta é presa). */
export function tetoGiro(ponta: PontaSpec): number {
  if (!ponta.solta || ponta.atrito === 0) return Infinity;
  return (ponta.atritoInterno * ponta.raioInterno) / ponta.atrito;
}

export function raioGiroEfetivo(ponta: PontaSpec, raioGiro: number): number {
  return Math.min(raioGiro, tetoGiro(ponta));
}
