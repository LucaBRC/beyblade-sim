// claude---(sistema-4d) claude---(integra-modelos) saiu do fontes.ts (teto de 200 linhas)
import { limites, transformar } from './malha.ts';
import type { Malha } from './malha.ts';

// Escala a malha (em torno da origem, o eixo de giro) para a largura (maior extensão em x ou z) e a altura
// (yMax − yMin) dadas; mesma escala em x e z. Serve ao F:D, que usa a forma do X:D (outro fundo 4D) por falta de malha.
export function escalarPara(m: Malha, larguraMm: number, alturaMm: number): Malha {
  const { min, max } = limites(m.triangulos);
  const sh = larguraMm / Math.max(max[0] - min[0], max[2] - min[2]);
  const sy = alturaMm / (max[1] - min[1]);
  return transformar(m, (x, y, z) => [x * sh, y * sy, z * sh]);
}
