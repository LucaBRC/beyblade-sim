// claude---(sim-pontas)
// Interface de toda ponta: dado o corpo e o chão, onde ela toca (ou null se não toca).

import type { Vec3 } from '../../core/vec3.ts';
import type { Chao } from '../chao.ts';
import type { Corpo } from '../corpo.ts';
import type { Pressao } from '../contensou.ts';
import type { PontaSpec } from '../bey-spec.ts'; // claude---(sistema-4d)

export interface ContatoPonta {
  /** ponto de aplicação do impulso, mundo */
  readonly ponto: Vec3;
  /** claude---(crista-normal) onde o chão é tocado, se difere do ponto (ponta plana: o fundo do disco); só saída */
  readonly tocado?: Vec3;
  /** normal do chão, apontando para cima */
  readonly normal: Vec3;
  /** penetração ao longo da normal (> 0), m */
  readonly profundidade: number;
  /** raio efetivo do atrito de giro só girando (torque máx = μ·N·raioGiro), m. Sai de raioContato e pressao */
  readonly raioGiro: number;
  // claude---(contensou) o atrito acoplado deslizar + girar precisa do raio do contato e da pressão nele
  /** raio do contato a, m */
  readonly raioContato: number;
  readonly pressao: Pressao;
}

export interface TipModel {
  /** claude---(sistema-4d) `ponta`: a ativa (ponta-ativa.ts), que o contato-chao.ts passa; ausente, c.spec.ponta */
  contato(c: Corpo, chao: Chao, ponta?: PontaSpec): ContatoPonta | null;
}
