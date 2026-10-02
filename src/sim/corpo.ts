// claude---(sim-corpo)
// Estado de um bey como corpo rígido e as contas de inércia no quadro do mundo.
// O estado guarda o momento angular L (em torno do centro de massa); o ω sai dele.
// Guardar L deixa o voo livre exato (L não muda sem torque) e o impulso simples (ΔL = r × J).

import { v, add, scale, cross, dot } from '../core/vec3.ts';
import type { Vec3 } from '../core/vec3.ts';
import { rotate, conj } from '../core/quat.ts';
import type { Quat } from '../core/quat.ts';
import type { BeySpec } from './bey-spec.ts';

export interface Contato {
  readonly ponto: Vec3;
  readonly normal: Vec3;
  /** força normal média no passo, N */
  readonly N: number;
}

export interface Corpo {
  readonly spec: BeySpec;
  /** centro de massa, m */
  p: Vec3;
  /** velocidade do centro de massa, m/s */
  v: Vec3;
  /** orientação corpo → mundo; o eixo de simetria é +Y do corpo */
  q: Quat;
  /** momento angular em torno do centro de massa, quadro do mundo, kg·m²/s */
  L: Vec3;
  /** lançado e ainda girando */
  ativo: boolean;
  /** último contato da ponta (telemetria e visão de depuração) */
  contato: Contato | null;
}

export function criarCorpo(spec: BeySpec): Corpo {
  return { spec, p: v(0, 0, 0), v: v(0, 0, 0), q: { x: 0, y: 0, z: 0, w: 1 }, L: v(0, 0, 0), ativo: false, contato: null };
}

/** Eixo de simetria do corpo no mundo. */
export const eixo = (c: Corpo): Vec3 => rotate(c.q, v(0, 1, 0));

/** Aplica no vetor do mundo a diagonal (dx, dy, dx) do quadro do corpo. */
function diagonalNoMundo(c: Corpo, a: Vec3, dx: number, dy: number): Vec3 {
  const b = rotate(conj(c.q), a);
  return rotate(c.q, v(b.x * dx, b.y * dy, b.z * dx));
}

/** I⁻¹·a no quadro do mundo. */
export const inversaInercia = (c: Corpo, a: Vec3): Vec3 => diagonalNoMundo(c, a, 1 / c.spec.I1, 1 / c.spec.I3);

/** I·a no quadro do mundo. */
export const inercia = (c: Corpo, a: Vec3): Vec3 => diagonalNoMundo(c, a, c.spec.I1, c.spec.I3);

/** Velocidade angular no mundo, rad/s. */
export const omega = (c: Corpo): Vec3 => inversaInercia(c, c.L);

/** Velocidade do ponto do corpo que está em p + r. */
export const velocidadeNoPonto = (c: Corpo, r: Vec3): Vec3 => add(c.v, cross(omega(c), r));

/** Impulso J aplicado no ponto p + r. */
export function aplicarImpulso(c: Corpo, r: Vec3, J: Vec3): void {
  c.v = add(c.v, scale(J, 1 / c.spec.massa));
  c.L = add(c.L, cross(r, J));
}

/** Giro em torno do próprio eixo, rad/s, com sinal (+ = anti-horário visto de cima com o eixo em pé). */
export const giro = (c: Corpo): number => dot(omega(c), eixo(c));

/** Energia cinética, J. */
export const energiaCinetica = (c: Corpo): number =>
  0.5 * c.spec.massa * dot(c.v, c.v) + 0.5 * dot(omega(c), c.L);
