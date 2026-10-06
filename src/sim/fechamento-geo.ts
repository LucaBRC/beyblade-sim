// claude---(choque-geometrico)
// Revisão total F1, passo 2: a taxa com que a folga entre os dois contornos fecha, pela geometria girada dos DOIS beys
// (não pela velocidade material de um ponto no ar, que no flanco de um dente a 500 rad/s dá ~7 m/s sem a folga fechar).
// A profundidade ao longo de uma direção fixa do mundo: superfície de A no ângulo φ do quadro de A menos a distância do
// ponto da superfície de P ao eixo de A. Girar um corpo de α = giro·dt em torno do eixo (+y do corpo) leva o ponto
// material de θ para θ − α; a superfície vista na mesma direção passa a ser a de r(θ + α). Só a rotação: a translação
// entra pela velocidade dos centros na normal (contato-beys.ts, manifold-beys.ts). Puro.
import { v, add, sub, scale } from '../core/vec3.ts';
import { rotate, conj } from '../core/quat.ts';
import { atan2, hypot, senCos } from '../core/trig/index.ts';
import type { FaixaContorno } from './bey-spec.ts';
import type { Corpo } from './corpo.ts';
import { eixo, giro } from './corpo.ts';
import { raioNoAngulo } from './contorno.ts';

/** A profundidade (m, na normal: × radial) depois de um tick só de rotação dos dois corpos; P penetra em A. */
export function profundidadeGirada(P: Corpo, A: Corpo, f: FaixaContorno, theta: number, fa: FaixaContorno, radial: number, dt: number): number {
  const exP = rotate(P.q, v(1, 0, 0)), ezP = rotate(P.q, v(0, 0, 1)), uP = eixo(P);
  const centro = add(P.p, scale(uP, (f.y0 + f.y1) / 2 - P.spec.l));
  const r = raioNoAngulo(f, theta + giro(P) * dt), sc = senCos(theta);
  const ponto = add(centro, add(scale(exP, r * sc.cos), scale(ezP, r * sc.sen)));
  const q = rotate(conj(A.q), sub(ponto, A.p));
  return (raioNoAngulo(fa, atan2(q.z, q.x) + giro(A) * dt) - hypot(q.x, q.z)) * radial;
}
