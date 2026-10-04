// claude---(selecao-hud)
// Limite de frequência da chamada de impacto ("FORTE!") do HUD: no meio da tela ela cansa se aparecer a cada batida.
// O tempo é o do sim (tick × DT): pausa e câmera lenta não liberam chamada a mais.
import type { Nivel } from '../vfx/niveis.ts';

/** Escolha de design: no mínimo 6 s de batalha entre duas chamadas (um duelo tem ~1 choque forte a cada 4 duelos). */
export const INTERVALO_CHAMADA_S = 6;
/** Só a partir de `forte` (níveis de data/vfx/impactos.ts). */
export const NIVEL_MINIMO_CHAMADA: Nivel = 3;

export class LimiteChamada {
  private ultima = -Infinity;
  private contagem = 0; // claude---(vfx-gemini-a)
  private readonly intervalo: number;
  private readonly nivelMinimo: Nivel;
  constructor(intervalo = INTERVALO_CHAMADA_S, nivelMinimo: Nivel = NIVEL_MINIMO_CHAMADA) {
    this.intervalo = intervalo;
    this.nivelMinimo = nivelMinimo;
  }

  /** true = mostrar a chamada deste choque (no tempo `t`, s do sim); conta como a última. */
  pedir(t: number, nivel: Nivel, intervalo = this.intervalo, maxPorRodada = Infinity): boolean { // claude---(vfx-gemini-a)
    if (nivel < this.nivelMinimo || this.contagem >= maxPorRodada || t - this.ultima < intervalo) return false;
    this.ultima = t;
    this.contagem++;
    return true;
  }

  novaRodada(): void { this.ultima = -Infinity; this.contagem = 0; } // claude---(vfx-gemini-a)
}
