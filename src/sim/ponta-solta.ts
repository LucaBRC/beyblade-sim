// claude---(sim-ponta-solta)
// Ponta solta (ES), modelo quase estático: a ponta gira num eixo interno e tem inércia desprezível
// (~1 g, ~4 mm de raio), então o torque de giro que chega ao corpo é o menor entre o do chão
// (μ·N·raioGiro) e o do eixo (μi·N·raioInterno). No laço de impulsos isso vira um raio de giro
// efetivo: min(μ·raioGiro, μi·raioInterno)/μ. Divergência da spec registrada no plano 1B.

import type { PontaSpec } from './bey-spec.ts';

export function raioGiroEfetivo(ponta: PontaSpec, raioGiro: number): number {
  if (!ponta.solta || ponta.atrito === 0) return raioGiro;
  return Math.min(ponta.atrito * raioGiro, ponta.atritoInterno * ponta.raioInterno) / ponta.atrito;
}
