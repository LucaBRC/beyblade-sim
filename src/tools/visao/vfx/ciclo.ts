// claude---(vfx)
// O ciclo de um quadro: alimenta o sim com o tempo de parede (acumulador a 2 kHz) e entrega o resultado ao
// núcleo do VFX. O hitstop NÃO passa por aqui: ele só segura o relógio do render (relogio.ts). Por isso o
// número de ticks do sim por quadro é o mesmo com ou sem hitstop e o estado da física é igual bit a bit.

import { DT } from '../../../sim/mundo.ts';
import { avancar } from '../batalha.ts';
import type { Contexto, Rodada } from '../batalha.ts';
import type { NucleoVfx } from './nucleo.ts';

/** Teto de ticks por quadro (uma pausa longa da aba não vira um salto enorme). */
export const MAX_TICKS_POR_QUADRO = 400;

export class Ciclo {
  /** parede ainda não gasta em ticks, s */
  acumulado = 0;

  reiniciar(): void { this.acumulado = 0; }

  /** Um quadro. `escala`: 1 normal, 0,1 câmera lenta. Devolve quantos ticks o sim andou. */
  quadro(dtReal: number, escala: number, pausado: boolean, rodada: Rodada, ctx: Contexto, nucleo: NucleoVfx): number {
    const fim = () => rodada.resultado !== null && !rodada.mundo.posRodada; // claude---(pos-rodada) com a mesa, o sim segue depois do resultado
    if (!pausado && !fim()) this.acumulado += dtReal * escala;
    let ticks = 0;
    for (; this.acumulado >= DT && ticks < MAX_TICKS_POR_QUADRO && !fim(); ticks++) {
      this.acumulado -= DT;
      nucleo.aoTick(rodada, avancar(rodada, ctx));
    }
    if (fim()) this.acumulado = 0; // congela: a rodada acabou
    nucleo.quadro(dtReal, pausado ? 0 : escala, rodada.mundo.tick * DT);
    return ticks;
  }
}
