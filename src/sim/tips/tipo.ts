// claude---(sim-pontas)
// Interface de toda ponta: dado o corpo e o chão, onde ela toca (ou null se não toca).

import type { Vec3 } from '../../core/vec3.ts';
import type { Chao } from '../chao.ts';
import type { Corpo } from '../corpo.ts';

export interface ContatoPonta {
  /** ponto de aplicação do impulso, mundo */
  readonly ponto: Vec3;
  /** normal do chão, apontando para cima */
  readonly normal: Vec3;
  /** penetração ao longo da normal (> 0), m */
  readonly profundidade: number;
  /** raio efetivo do atrito de giro neste apoio (torque máx = μ·N·raioGiro), m */
  readonly raioGiro: number;
}

export interface TipModel {
  contato(c: Corpo, chao: Chao): ContatoPonta | null;
}
