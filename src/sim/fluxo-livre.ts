// claude---(sim-integrador)
// Rotação livre EXATA de um corpo simétrico (I1 = I2) durante dt, sem torque.
// Com L fixo no mundo, ω = (|L|/I1)·L̂ + L3·(1/I3 − 1/I1)·ê3, e a orientação é
//   q(t+dt) = rot(L̂, |L|·dt/I1) · q(t) · rot_corpo(Y, L3·(1/I3 − 1/I1)·dt).
// Por que não um passo implícito (Euler para trás): a 2 kHz, o bamboleio de um bey a ~5.000 rpm
// gira ~0,2 rad por passo e o Euler implícito o amorteceria em ~20 ms, o que é falso.
// Aqui |L| e a energia de rotação se conservam até o arredondamento.

import { v, dot, len, scale } from '../core/vec3.ts';
import type { Vec3 } from '../core/vec3.ts';
import { fromAxisAngle, mul, normalize, rotate } from '../core/quat.ts';
import type { Quat } from '../core/quat.ts';

const Y = v(0, 1, 0);

export function fluxoLivre(q: Quat, L: Vec3, I1: number, I3: number, dt: number): Quat {
  const modL = len(L);
  if (modL === 0) return q;
  const L3 = dot(L, rotate(q, Y));
  const noMundo = fromAxisAngle(scale(L, 1 / modL), (modL / I1) * dt);
  const noCorpo = fromAxisAngle(Y, L3 * (1 / I3 - 1 / I1) * dt);
  return normalize(mul(mul(noMundo, q), noCorpo));
}
