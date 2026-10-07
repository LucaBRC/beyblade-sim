// claude---(impacto-arena)
// O fim da rodada como no beyblade-arena (game.ts:862-890, arena.ts:601-605, 1561-1570), sem congelar nada. Puro.
//   Blackout: luz ambiente −55% e principal −50%, voltando em 0,55 s.
// claude---(ux-efeitos) a câmera lenta do render (0,35× por 1,15 s e a rampa até 1,5×) saiu a pedido do dono (07-10-2026): o fim da rodada passa
// em velocidade normal. O relógio do render (vfx/relogio.ts) segue o sim como em qualquer outro momento.

export const FIM = { blackout: 0.55, hemi: 0.55, sol: 0.5 } as const;

export class FimRodada {
  /** s de parede desde o disparo; < 0 = nada acontecendo */
  private t = -1;

  disparar(): void { this.t = 0; }
  limpar(): void { this.t = -1; }
  passo(dtReal: number): void { if (this.t >= 0) this.t += dtReal; }

  /** 0 a 1: o quanto o blackout está fundo agora (1 no disparo, 0 em 0,55 s). */
  private fundo(): number { return this.t >= 0 && this.t < FIM.blackout ? 1 - this.t / FIM.blackout : 0; }
  /** multiplicadores das luzes do look */
  fatorHemi(): number { return 1 - FIM.hemi * this.fundo(); }
  fatorSol(): number { return 1 - FIM.sol * this.fundo(); }
}
