// claude---(massa-aberta)
// Escolhe o método de massa por peça: divergência (exata) em malha fechada, voxel com enrolamento em malha aberta.
import { aberturaPercentual, propriedadesMassa } from './massa.ts';
import type { PropriedadesMassa } from './massa.ts';
import { propriedadesMassaVoxel } from './massa-voxel.ts';
import type { PropriedadesVoxel } from './massa-voxel.ts';

/** acima disto (dispersão % entre os volumes por eixo) a divergência não é confiável */
export const LIMIAR_ABERTURA_PERCENTUAL = 2;
/** aresta do voxel, mm */
export const PASSO_VOXEL_MM = 0.25;

export type ResultadoPeca =
  | { readonly metodo: 'divergencia'; readonly abertura: number; readonly propriedades: PropriedadesMassa }
  | { readonly metodo: 'voxel'; readonly abertura: number; readonly propriedades: PropriedadesVoxel };

export function propriedadesDaPeca(tri: Float64Array, passo: number = PASSO_VOXEL_MM): ResultadoPeca {
  const abertura = aberturaPercentual(tri);
  return abertura > LIMIAR_ABERTURA_PERCENTUAL
    ? { metodo: 'voxel', abertura, propriedades: propriedadesMassaVoxel(tri, passo) }
    : { metodo: 'divergencia', abertura, propriedades: propriedadesMassa(tri) };
}
