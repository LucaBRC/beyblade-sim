// claude---(nucleo-matematica)
// Quatérnio unitário imutável: orientação corpo → mundo.

import { v, cross, dot, add, scale, len } from './vec3.ts';
import type { Vec3 } from './vec3.ts';
import { senCos } from './trig/index.ts'; // claude---(troca-trig)

export interface Quat {
  readonly x: number;
  readonly y: number;
  readonly z: number;
  readonly w: number;
}

export const IDENT: Quat = { x: 0, y: 0, z: 0, w: 1 };

export const mul = (a: Quat, b: Quat): Quat => ({
  x: a.w * b.x + a.x * b.w + a.y * b.z - a.z * b.y,
  y: a.w * b.y - a.x * b.z + a.y * b.w + a.z * b.x,
  z: a.w * b.z + a.x * b.y - a.y * b.x + a.z * b.w,
  w: a.w * b.w - a.x * b.x - a.y * b.y - a.z * b.z,
});

export const conj = (q: Quat): Quat => ({ x: -q.x, y: -q.y, z: -q.z, w: q.w });

export function normalize(q: Quat): Quat {
  const l = Math.sqrt(q.x * q.x + q.y * q.y + q.z * q.z + q.w * q.w);
  return { x: q.x / l, y: q.y / l, z: q.z / l, w: q.w / l };
}

/** Gira o vetor a pelo quatérnio q: a + 2w(u×a) + 2u×(u×a). */
export function rotate(q: Quat, a: Vec3): Vec3 {
  const u = v(q.x, q.y, q.z);
  const t = scale(cross(u, a), 2);
  return add(add(a, scale(t, q.w)), cross(u, t));
}

/** Rotação de `angulo` rad em torno do eixo unitário `eixo` (regra da mão direita). */
export function fromAxisAngle(eixo: Vec3, angulo: number): Quat {
  const sc = senCos(angulo / 2); // claude---(troca-trig) trig própria: o mesmo bit no Node e no navegador
  const s = sc.sen;
  return { x: eixo.x * s, y: eixo.y * s, z: eixo.z * s, w: sc.cos };
}

/** Menor rotação que leva o unitário a ao unitário b. */
export function fromTo(a: Vec3, b: Vec3): Quat {
  const c = cross(a, b);
  const d = dot(a, b);
  if (d < -1 + 1e-12) {
    const eixo = Math.abs(a.x) < 0.9 ? cross(a, v(1, 0, 0)) : cross(a, v(0, 1, 0));
    return fromAxisAngle(scale(eixo, 1 / len(eixo)), Math.PI);
  }
  return normalize({ x: c.x, y: c.y, z: c.z, w: 1 + d });
}
