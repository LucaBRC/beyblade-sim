// claude---(impacto-arena)
// O fim da rodada como no beyblade-arena (game.ts:862-890, arena.ts:601-605, 1561-1570), sem congelar nada. Puro.
//   Blackout: luz ambiente −55% e principal −50%, voltando em 0,55 s.
//   Câmera lenta SÓ DO DESENHO: o render anda a 0,35× do sim por 1,15 s e depois acelera, sem salto, até 1,5× (a taxa
//   de alcance do relógio, vfx/relogio.ts) e alcança o sim. A física segue no ritmo de sempre (há mesa em volta do
//   BB-10 e o vencedor continua girando); o relógio do render pede a pose pelo tempo (anel de poses).

import { TAXA_ALCANCE } from '../vfx/relogio.ts';

export const FIM = { blackout: 0.55, hemi: 0.55, sol: 0.5, lento: 0.35, segura: 1.15, rampa: 0.5 } as const;

export class FimRodada {
  /** s de parede desde o disparo; < 0 = nada acontecendo */
  private t = -1;

  get ativo(): boolean { return this.t >= 0 && this.t < FIM.segura + FIM.rampa; }

  disparar(): void { this.t = 0; }
  limpar(): void { this.t = -1; }
  passo(dtReal: number): void { if (this.t >= 0) this.t += dtReal; }

  /** 0 a 1: o quanto o blackout está fundo agora (1 no disparo, 0 em 0,55 s). */
  private fundo(): number { return this.t >= 0 && this.t < FIM.blackout ? 1 - this.t / FIM.blackout : 0; }
  /** multiplicadores das luzes do look */
  fatorHemi(): number { return 1 - FIM.hemi * this.fundo(); }
  fatorSol(): number { return 1 - FIM.sol * this.fundo(); }

  /**
   * Ritmo do render (render/sim) para `RelogioVisual.ritmo`: 0,35 enquanto segura, depois sobe em rampa linear até a
   * taxa de alcance (a velocidade do render é contínua); null = o relógio volta ao normal (alcança e acompanha).
   */
  ritmo(): number | null {
    if (this.t < 0) return null;
    if (this.t < FIM.segura) return FIM.lento;
    const u = (this.t - FIM.segura) / FIM.rampa;
    return u < 1 ? FIM.lento + (TAXA_ALCANCE - FIM.lento) * u : null;
  }
}
