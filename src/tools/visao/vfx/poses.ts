// claude---(vfx)
// Anel de poses: guarda a pose de cada corpo a cada tick (posição, quatérnio, fundo da ponta, ativo) para o
// render, que pode ficar alguns ms atrás do sim no hitstop, pedir o snapshot pelo tempo da sim.

import type { Corpo } from '../../../sim/corpo.ts';
import { fundoDaPonta } from '../../../sim/mundo.ts';

/** px py pz | qx qy qz qw | fx fy fz | ativo */
export const POR_CORPO = 11;

export class AnelDePoses {
  readonly capacidade: number;
  readonly corpos: number;
  readonly d: Float64Array;
  ultimo = -1;

  constructor(capacidade: number, corpos: number) {
    this.capacidade = capacidade;
    this.corpos = corpos;
    this.d = new Float64Array(capacidade * corpos * POR_CORPO);
  }

  limpar(): void { this.ultimo = -1; }

  get primeiro(): number { return Math.max(0, this.ultimo - this.capacidade + 1); }

  /** Grava o estado do tick `tick` (chamar depois de cada passo, em ordem). */
  gravar(tick: number, corpos: readonly Corpo[]): void {
    corpos.forEach((c, lado) => {
      const o = this.slot(tick, lado), d = this.d, f = fundoDaPonta(c);
      d[o] = c.p.x; d[o + 1] = c.p.y; d[o + 2] = c.p.z;
      d[o + 3] = c.q.x; d[o + 4] = c.q.y; d[o + 5] = c.q.z; d[o + 6] = c.q.w;
      d[o + 7] = f.x; d[o + 8] = f.y; d[o + 9] = f.z; d[o + 10] = c.ativo ? 1 : 0;
    });
    this.ultimo = tick;
  }

  /** Deslocamento em `d` da pose do corpo `lado` no tick pedido (preso ao intervalo guardado). */
  indice(tick: number, lado: number): number {
    const t = this.ultimo < 0 ? tick : Math.min(Math.max(tick, this.primeiro), this.ultimo);
    return this.slot(t, lado);
  }

  private slot(tick: number, lado: number): number { return ((tick % this.capacidade) * this.corpos + lado) * POR_CORPO; }
}
