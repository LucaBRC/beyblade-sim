// claude---(vfx-quarks)
// Tipos para os pedidos de efeito da direção Quarks consumidos pela camada Three.

import type { Nivel } from '../niveis.ts';
import type { Lance } from '../direcoes/direcao.ts';

export type TipoPedidoQuarks =
  | 'choque'
  | 'atrito'
  | 'parede'
  | 'poeira'
  | 'voo'
  | 'pouso'
  | 'ring-out'
  | 'parou';

export interface PedidoQuarks {
  readonly tipo: TipoPedidoQuarks;
  readonly lance: Lance;
  readonly nivel?: Nivel;
  readonly dt?: number;
  readonly forca?: number;
}
