// claude---(sim-contato)
// Impulsos sequenciais no contato ponta × chão (estilo Box2D/Catto), num ponto só:
//  - normal: impede a penetração; restituição acima de 5 cm/s; corrige a penetração aos poucos
//    (Baumgarte, β = 0,2, folga de 0,02 mm);
//  - atrito: Coulomb em disco, |jt| ≤ μ·jn;
//  - atrito de giro: torque em torno da normal, |js| ≤ μ·jn·raioGiro.
// Os impulsos são acumulados e limitados em ITERACOES passadas. A força normal sai do impulso
// (N = jn/dt); nunca é m·g.

import { add, sub, scale, dot, cross, len, baseTangente } from '../core/vec3.ts';
import type { Vec3 } from '../core/vec3.ts';
import type { Corpo } from './corpo.ts';
import { aplicarImpulso, inversaInercia, omega, velocidadeNoPonto } from './corpo.ts';
import type { ContatoPonta } from './tips/tipo.ts';

const ITERACOES = 4;
const BETA = 0.2;
const FOLGA = 0.00002;
const LIMIAR_QUIQUE = 0.05;

/** Resolve o contato e devolve a força normal média no passo, N. */
export function resolverContatoChao(c: Corpo, k: ContatoPonta, dt: number): number {
  const { massa, restituicao } = c.spec;
  const mu = c.spec.ponta.atrito;
  const n = k.normal;
  const r = sub(k.ponto, c.p);
  const [t1, t2] = baseTangente(n);
  const massaEfetiva = (d: Vec3): number => 1 / (1 / massa + dot(d, cross(inversaInercia(c, cross(r, d)), r)));
  const mn = massaEfetiva(n), m1 = massaEfetiva(t1), m2 = massaEfetiva(t2);
  const mGiro = 1 / dot(n, inversaInercia(c, n));

  const vn0 = dot(velocidadeNoPonto(c, r), n);
  const quique = vn0 < -LIMIAR_QUIQUE ? -restituicao * vn0 : 0;
  const alvo = Math.max(quique, (BETA / dt) * Math.max(0, k.profundidade - FOLGA));

  let jn = 0, j1 = 0, j2 = 0, js = 0;
  for (let it = 0; it < ITERACOES; it++) {
    const novoJn = Math.max(0, jn + mn * (alvo - dot(velocidadeNoPonto(c, r), n)));
    aplicarImpulso(c, r, scale(n, novoJn - jn));
    jn = novoJn;

    const vc = velocidadeNoPonto(c, r);
    let a1 = j1 - m1 * dot(vc, t1);
    let a2 = j2 - m2 * dot(vc, t2);
    const modulo = Math.sqrt(a1 * a1 + a2 * a2);
    if (modulo > mu * jn) {
      a1 *= (mu * jn) / modulo;
      a2 *= (mu * jn) / modulo;
    }
    aplicarImpulso(c, r, add(scale(t1, a1 - j1), scale(t2, a2 - j2)));
    j1 = a1;
    j2 = a2;

    const limite = mu * jn * k.raioGiro;
    const novoJs = Math.max(-limite, Math.min(limite, js - mGiro * dot(omega(c), n)));
    c.L = add(c.L, scale(n, novoJs - js));
    js = novoJs;
  }
  return jn / dt;
}

/** Arrasto do ar no giro: L ← L·(1 − dt·(k1 + k2·|ω|)/I3), sem passar de zero. */
export function aplicarArrasto(c: Corpo, dt: number): void {
  const { k1, k2 } = c.spec.ar;
  if (k1 === 0 && k2 === 0) return;
  const f = 1 - (dt * (k1 + k2 * len(omega(c)))) / c.spec.I3;
  c.L = scale(c.L, Math.max(0, f));
}
