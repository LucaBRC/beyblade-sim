// claude---(vfx)
// Relógio do render. A física tem o relógio dela (tick × DT) e ninguém o toca aqui; o render pede o
// snapshot pelo tempo `tRender` <= `tSim`. Hitstop = o tRender para por alguns ms de parede e depois
// alcança o tSim um pouco mais rápido que o tempo real. O sim continua sendo alimentado por fora (ciclo.ts).

/** Alcança o sim a 1,5× do ritmo normal. */
export const TAXA_ALCANCE = 1.5;
/** Atraso máximo permitido, s de sim: acima disso o hitstop é recusado (o anel de poses é finito). */
export const ATRASO_MAXIMO = 0.3;
/** claude---(impacto-arena) acima deste atraso (s de sim) o `rebobinar` do núcleo recusa: o anel de poses guarda 2,048 s */
export const ATRASO_LENTO = 1.5;

export class RelogioVisual {
  tRender = 0;
  /** parede restante do hitstop, s */
  congelado = 0;

  reiniciar(): void { this.tRender = 0; this.congelado = 0; } // claude---(ux-efeitos) sem `ritmo`: o render nunca anda em câmera lenta

  /** Pede hitstop de `s` s de parede; recusa se o render já está muito atrás do sim. */
  congelar(s: number, tSim: number): boolean {
    if (tSim - this.tRender > ATRASO_MAXIMO) return false;
    this.congelado = Math.max(this.congelado, s);
    return true;
  }

  /** Avança o render. `escala` = câmera lenta (0,1) ou 1; 0 = pausa. Devolve quanto o render andou, s de sim. */
  avancar(dtReal: number, escala: number, tSim: number): number {
    if (this.congelado > 0) {
      this.congelado = Math.max(0, this.congelado - dtReal);
      return 0;
    }
    const novo = Math.min(tSim, this.tRender + dtReal * escala * TAXA_ALCANCE); // claude---(ux-efeitos) sempre alcança o sim a 1,5×
    const andou = Math.max(0, novo - this.tRender);
    this.tRender = Math.max(this.tRender, novo);
    return andou;
  }
}
