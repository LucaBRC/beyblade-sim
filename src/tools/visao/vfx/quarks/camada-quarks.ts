// claude---(vfx-quarks)
// Camada de renderização visual Three.js com three.quarks e BatchedRenderer.

import * as THREE from 'three';
import { BatchedRenderer } from 'three.quarks';
import { filaQuarksGlobal, FilaQuarks } from './fila.ts';
import { criarSistemasQuarks, type ColecaoSistemasQuarks } from './sistemas.ts';
import {
  contarVivas,
  emitirAtrito,
  emitirChoque,
  emitirParede,
  emitirParou,
  emitirPouso,
  emitirRingOut,
  emitirVoo,
} from './emissor-quarks.ts';
import { aquecerTexturasQuarks } from './texturas.ts';

export class CamadaQuarks {
  readonly batchedRenderer: BatchedRenderer;
  readonly sistemas: ColecaoSistemasQuarks;
  private readonly cena: THREE.Scene;
  private readonly fila: FilaQuarks;
  private ativo = false;

  constructor(cena: THREE.Scene, fila: FilaQuarks = filaQuarksGlobal) {
    this.cena = cena;
    this.fila = fila;
    this.batchedRenderer = new BatchedRenderer();
    this.sistemas = criarSistemasQuarks();

    this.cena.add(this.batchedRenderer);
    for (const ps of this.sistemas.todos) {
      this.cena.add(ps.emitter);
      this.batchedRenderer.addSystem(ps);
    }
    this.batchedRenderer.visible = false;
  }

  get vivas(): number {
    return contarVivas(this.sistemas);
  }

  ativar(sim: boolean): void {
    this.ativo = sim;
    this.batchedRenderer.visible = sim;
    if (!sim) {
      this.limpar();
    }
  }

  limpar(): void {
    this.fila.limpar();
    for (const ps of this.sistemas.todos) {
      ps.restart();
    }
  }

  dispose(): void {
    this.ativar(false);
    for (const ps of this.sistemas.todos) {
      this.batchedRenderer.deleteSystem(ps);
      if (ps.emitter.parent) ps.emitter.parent.remove(ps.emitter);
      ps.dispose();
    }
    if (this.batchedRenderer.parent) {
      this.batchedRenderer.parent.remove(this.batchedRenderer);
    }
  }

  /** Atualiza as partículas no relógio VISUAL (dtReal ou PASSO). Pausado: dt = 0. */
  passo(dtVisual: number): void {
    if (!this.ativo) {
      this.fila.limpar();
      return;
    }

    const pedidos = this.fila.drenar();
    for (const p of pedidos) {
      const v = this.vivas;
      switch (p.tipo) {
        case 'choque':
          emitirChoque(this.sistemas, p.lance, p.nivel ?? 1, v);
          break;
        case 'parede':
          emitirParede(this.sistemas, p.lance, p.nivel ?? 1, p.dt ?? 0, v);
          break;
        case 'atrito':
          emitirAtrito(this.sistemas, p.lance, p.dt ?? 0, v);
          break;
        case 'voo':
          emitirVoo(this.sistemas, p.lance, p.forca ?? 0, p.dt ?? 0, v);
          break;
        case 'pouso':
          emitirPouso(this.sistemas, p.lance, v);
          break;
        case 'ring-out':
          emitirRingOut(this.sistemas, p.lance, v);
          break;
        case 'parou':
          emitirParou(this.sistemas, p.lance, v);
          break;
        case 'poeira':
          break;
      }
    }

    this.batchedRenderer.update(dtVisual);
  }

  async pronto(): Promise<void> {
    await aquecerTexturasQuarks();
  }
}
