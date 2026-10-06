// claude---(quina-pontas)
// Ponto de contato da ponta inclinada e cone de equilíbrio sen θ* = (I1/I3)·ρ/l. Unidade: mm, rad. Só medição.
import type { Vert } from './vertices.ts';

export interface Contato {
  readonly min: number;
  readonly media: number;
  readonly max: number;
}

/**
 * ρ(θ): braço do ponto de apoio no plano da inclinação. Inclinada de θ para o lado φ, a altura do vértice é
 * y·cosθ − u·senθ, com u = x·cosφ + z·senφ; o apoio é o vértice mais baixo e ρ é o u dele.
 * `azimutes` (graus): uma ponta de revolução usa [0]; uma malha facetada usa a volta toda.
 */
export function rhoDeTheta(v: readonly Vert[], theta: number, azimutes: readonly number[]): Contato {
  const c = Math.cos(theta), s = Math.sin(theta);
  let min = Infinity, max = -Infinity, soma = 0;
  for (const g of azimutes) {
    const cf = Math.cos((g * Math.PI) / 180), sf = Math.sin((g * Math.PI) / 180);
    let melhor = Infinity, rho = 0;
    for (const p of v) {
      const u = p.x * cf + p.z * sf;
      const h = p.y * c - u * s;
      if (h < melhor) { melhor = h; rho = u; }
    }
    min = Math.min(min, rho); max = Math.max(max, rho); soma += rho;
  }
  return { min, media: soma / azimutes.length, max };
}

/** θ* do cone com ρ fixo: sen θ* = k·ρ/l (k = I1/I3; ρ e l na mesma unidade). Satura em 90°. */
export const thetaFixo = (k: number, rho: number, l: number): number => Math.asin(Math.min(1, (k * rho) / l));

/** θ* da fórmula fechada com a quina: ρ = a + r_q·senθ  ⇒  sen θ* = k·a / (l − k·r_q). */
export const thetaFechado = (k: number, a: number, rq: number, l: number): number => Math.asin(Math.min(1, (k * a) / (l - k * rq)));

/**
 * θ* autoconsistente com o perfil da malha: a menor raiz de senθ − k·ρ(θ)/l (raiz estável, onde f passa de − para +).
 * Varre θ de 0,02° até `maxGraus`. Devolve rad e o ρ no ponto (média dos azimutes), ou null se não cruza.
 */
export function thetaAutoconsistente(
  v: readonly Vert[], k: number, l: number, azimutes: readonly number[], maxGraus = 60
): { theta: number; rho: number } | null {
  const passo = 0.02;
  let antes = Number.NaN;
  for (let g = passo; g <= maxGraus; g += passo) {
    const t = (g * Math.PI) / 180;
    const rho = rhoDeTheta(v, t, azimutes).media;
    const f = Math.sin(t) - (k * rho) / l;
    if (!Number.isNaN(antes) && antes < 0 && f >= 0) return { theta: t, rho };
    antes = f;
  }
  return null;
}
