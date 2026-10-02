// claude---(nucleo-matematica)
// Vetor 3D imutável. Y para cima, unidades SI.

export interface Vec3 {
  readonly x: number;
  readonly y: number;
  readonly z: number;
}

export const v = (x: number, y: number, z: number): Vec3 => ({ x, y, z });
export const ZERO: Vec3 = v(0, 0, 0);
export const UP: Vec3 = v(0, 1, 0);

export const add = (a: Vec3, b: Vec3): Vec3 => v(a.x + b.x, a.y + b.y, a.z + b.z);
export const sub = (a: Vec3, b: Vec3): Vec3 => v(a.x - b.x, a.y - b.y, a.z - b.z);
export const scale = (a: Vec3, s: number): Vec3 => v(a.x * s, a.y * s, a.z * s);
export const addScaled = (a: Vec3, b: Vec3, s: number): Vec3 => v(a.x + b.x * s, a.y + b.y * s, a.z + b.z * s);
export const dot = (a: Vec3, b: Vec3): number => a.x * b.x + a.y * b.y + a.z * b.z;
export const cross = (a: Vec3, b: Vec3): Vec3 =>
  v(a.y * b.z - a.z * b.y, a.z * b.x - a.x * b.z, a.x * b.y - a.y * b.x);
export const len = (a: Vec3): number => Math.sqrt(dot(a, a));

/** Vetor unitário; devolve ZERO para o vetor nulo. */
export function norm(a: Vec3): Vec3 {
  const l = len(a);
  return l > 0 ? scale(a, 1 / l) : ZERO;
}

/** Dois vetores unitários perpendiculares a n (n unitário), formando base ortonormal. */
export function baseTangente(n: Vec3): [Vec3, Vec3] {
  const ref = Math.abs(n.y) < 0.9 ? UP : v(1, 0, 0);
  const t1 = norm(cross(ref, n));
  return [t1, cross(n, t1)];
}
