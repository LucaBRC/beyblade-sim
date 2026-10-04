// claude---(vfx-quarks)
// Fila de pedidos de efeito entre a direção pura 'Q' e a camada de render three.quarks.

import type { PedidoQuarks } from './tipos.ts';

export class FilaQuarks {
  private itens: PedidoQuarks[] = [];

  enfileirar(pedido: PedidoQuarks): void {
    // Teto de segurança para evitar acúmulo descontrolado se o render travar
    if (this.itens.length < 256) {
      this.itens.push(pedido);
    }
  }

  drenar(): PedidoQuarks[] {
    if (this.itens.length === 0) return [];
    const lista = this.itens;
    this.itens = [];
    return lista;
  }

  limpar(): void {
    this.itens.length = 0;
  }
}

export const filaQuarksGlobal = new FilaQuarks();
