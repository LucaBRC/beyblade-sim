// claude---(contratos-1b)
// Contorno de colisão do bey. Por enquanto, cilindros com o raio máximo de cada peça (o que a
// spec manda usar quando falta o contorno de verdade); a trilha de content do 1B troca pelos
// contornos medidos das malhas (data/contornos/).

import type { FaixaContorno, Material } from '../sim/bey-spec.ts';

export interface Cilindro {
  readonly raio: number;
  /** alturas acima do fundo da ponta, m */
  readonly y0: number;
  readonly y1: number;
  readonly material: Material;
}

export const AMOSTRAS_CILINDRO = 64;

export function contornoDeCilindros(cilindros: readonly Cilindro[]): FaixaContorno[] {
  return cilindros.map((c) => ({
    y0: c.y0,
    y1: c.y1,
    raios: new Array<number>(AMOSTRAS_CILINDRO).fill(c.raio),
    materiais: new Array<Material>(AMOSTRAS_CILINDRO).fill(c.material),
  }));
}
