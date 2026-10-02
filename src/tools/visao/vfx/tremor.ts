// claude---(vfx)
// Tremor de câmera: amplitude que decai no tempo de parede (continua durante o hitstop, que é onde ele aparece).

import { criarPrng, proximo } from '../../../core/prng.ts';

/** Teto do deslocamento, m (4 mm a 0,5 m de distância ≈ 10 px). */
export const TREMOR_MAXIMO = 0.004;
const DECAIMENTO = 11;

export class Tremor {
  amplitude = 0;
  dx = 0; dy = 0; dz = 0;
  private readonly prng = criarPrng(7);

  adicionar(a: number): void { this.amplitude = Math.min(TREMOR_MAXIMO, Math.max(this.amplitude, a)); }

  /** Sorteia o deslocamento deste quadro e faz a amplitude decair. */
  passo(dtReal: number): void {
    this.amplitude *= Math.exp(-DECAIMENTO * dtReal);
    if (this.amplitude < 1e-6) { this.amplitude = 0; this.dx = this.dy = this.dz = 0; return; }
    const a = this.amplitude;
    this.dx = (proximo(this.prng) - 0.5) * 2 * a;
    this.dy = (proximo(this.prng) - 0.5) * 2 * a;
    this.dz = (proximo(this.prng) - 0.5) * 2 * a;
  }

  limpar(): void { this.amplitude = 0; this.dx = this.dy = this.dz = 0; }
}
