// claude---(vfx)
// Relógio do render. A física tem o relógio dela (tick × DT) e ninguém o toca aqui; o render pede o
// snapshot pelo tempo `tRender` <= `tSim`. Hitstop = o tRender para por alguns ms de parede e depois
// alcança o tSim um pouco mais rápido que o tempo real. O sim continua sendo alimentado por fora (ciclo.ts).

/** Alcança o sim a 1,5× do ritmo normal. */
export const TAXA_ALCANCE = 1.5;
/** Atraso máximo permitido, s de sim: acima disso o hitstop é recusado (o anel de poses é finito). */
export const ATRASO_MAXIMO = 0.3;
/** claude---(impacto-arena) acima deste atraso (s de sim) o ritmo da câmera lenta é ignorado: o anel de poses guarda 2,048 s */
export const ATRASO_LENTO = 1.5;

export class RelogioVisual {
  tRender = 0;
  /** parede restante do hitstop, s */
  congelado = 0;
  /** claude---(impacto-arena) câmera lenta só do render (fim da rodada): render/sim; null = acompanha o sim (e alcança a 1,5×) */
  ritmo: number | null = null;

  reiniciar(): void { this.tRender = 0; this.congelado = 0; this.ritmo = null; }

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
    const lento = this.ritmo !== null && tSim - this.tRender < ATRASO_LENTO; // claude---(impacto-arena)
    const novo = Math.min(tSim, this.tRender + dtReal * escala * (lento ? this.ritmo as number : TAXA_ALCANCE));
    const andou = Math.max(0, novo - this.tRender);
    this.tRender = Math.max(this.tRender, novo);
    return andou;
  }
}
