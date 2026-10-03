// claude---(vfx-opus)
// Contas de cor das direções (puras). Cor acima de 1 = HDR: só o que passa do limiar do bloom brilha.
import type { Cor3 } from '../receitas.ts';

export const BRANCO: Cor3 = [1, 1, 1];
export const mistura = (a: Cor3, b: Cor3, t: number): Cor3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
export const vezes = (a: Cor3, k: number): Cor3 => [a[0] * k, a[1] * k, a[2] * k];
/** A cor do bey clareada para virar luz (a cor pura do bey some no aditivo sobre o estádio branco). */
export const luzDe = (c: Cor3, k = 1): Cor3 => vezes(mistura(c, BRANCO, 0.25), k);
