// claude---(vfx)
// O que o VFX lê dos fatos da física, já em forma de evento do render (posição, normal, grandeza, materiais).
// Puro: sem three, sem estado do sim.

import type { Material } from '../../../sim/bey-spec.ts';
import type { ParDeContato } from '../../../sim/comandos.ts';

export interface Evento {
  /** 'teste' é o impacto de demonstração da tecla I: passa pelos mesmos limiares, como um choque bey × bey */
  readonly tipo: 'choque' | 'contato' | 'saiu' | 'teste' | 'parou'; // claude---(vfx-opus) 'parou' = sleep-out (só as direções usam)
  readonly tick: number;
  readonly x: number; readonly y: number; readonly z: number;
  /** normal unitária do contato (de b para a); em 'saiu', para cima */
  readonly nx: number; readonly ny: number; readonly nz: number;
  /** choque e contato bey × bey: impulso normal, N·s. contato com o estádio: força, N */
  readonly magnitude: number;
  readonly par: ParDeContato | 'saiu';
  readonly materiais: readonly [Material, Material];
  /** |v_t| no ponto, m/s (só 'contato') */
  readonly deslizamento: number;
  /** corpos envolvidos (b = −1: o estádio); em 'saiu', a é quem saiu */
  readonly a: number;
  readonly b: number;
}

/** Choque, só para quem quer montar um evento de teste. */
export const eventoDeTeste = (tick: number, x: number, y: number, z: number, magnitude: number): Evento => ({
  tipo: 'teste', tick, x, y, z, nx: 1, ny: 0, nz: 0, magnitude, par: 'bey-bey', materiais: ['metal', 'metal'], deslizamento: 0, a: 0, b: 1,
});
