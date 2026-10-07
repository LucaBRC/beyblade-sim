// claude---(vfx-bonitos)
// As primitivas do pincel que os looks com folhas (golpe-manga.ts, energia.ts) dividem: faísca de rastro longo (risco
// aditivo com miolo branco, gravidade e quique: esfria do branco ao vermelho no shader) e um sopro de poeira.

import type { Cor3 } from '../receitas.ts';
import type { Lance } from './direcao.ts';
import { CURVA } from './particulas.ts';
import type { Pincel } from './pincel.ts';

const POEIRA: Cor3 = [0.62, 0.64, 0.7];

/** `q` faíscas saindo pela normal do lance; `escala` cresce a velocidade e o rastro. */
export function faiscasRastro(p: Pincel, l: Lance, q: number, cor: Cor3, escala = 1): void {
  if (q <= 0) return;
  p.leque(l, l, q, {
    vel: 1.1 * escala, vida: 0.32, comp: 0.02 * escala, larg: 0.0016, abertura: 0.9, subida: 0.45,
    cor, a: 1, nucleo: 1, grav: 2.2, arrasto: 2.5, quica: 0.35, curva: CURVA.linear, variacao: 0.8,
  });
}

export function poeiraLeve(p: Pincel, l: Lance, q: number): void {
  p.nuvens(l, { nx: 0, ny: 1, nz: 0 }, q, 0.006, 0.05, 0.4, POEIRA, 0.55);
}
