// claude---(contratos-1b)
// Contorno de colisão em cilindros: o que a spec manda usar quando falta o contorno medido da peça.

import type { FaixaContorno, Material } from '../sim/bey-spec.ts';

export interface Cilindro {
  readonly raio: number;
  /** alturas acima do fundo da ponta, m */
  readonly y0: number;
  readonly y1: number;
  readonly material: Material;
}

export const AMOSTRAS_CILINDRO = 64;

/** `amostras` (claude---(content-1b)): n do contorno em que o cilindro vai se misturar. */
export function contornoDeCilindros(cilindros: readonly Cilindro[], amostras: number = AMOSTRAS_CILINDRO): FaixaContorno[] {
  return cilindros.map((c) => ({
    y0: c.y0,
    y1: c.y1,
    raios: new Array<number>(amostras).fill(c.raio),
    materiais: new Array<Material>(amostras).fill(c.material),
  }));
}
