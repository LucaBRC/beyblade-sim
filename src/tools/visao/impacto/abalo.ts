// claude---(impacto-arena)
// Soco e tremor da câmera, como no beyblade-arena (arena.ts:1367-1368, 1732-1788). Puro: sem three.
//   Soco: o enquadramento aperta na troca (raio −12%, FOV −3,6° no máximo) e respira por ~0,4 s.
//   Tremor: ROLL + PITCH em volta do eixo de visão (sen 47t e sen 31t, frequências incomensuráveis), não deslocamento:
//   o deslocamento aleatório por quadro parece quadro perdido. Teto 0,09 → ~4,6° de roll e ~1,8° de pitch.
// TODO choque bey × bey soma, proporcional ao impulso sobre o forte (na batalha, o forte arcade 0,124 N·s: reacao.ts): até o toque mexe um pouco.

import type { Nivel } from '../vfx/niveis.ts';

/** p97 do impulso bey × bey na física pura, N·s (data/vfx/impactos.ts); a batalha usa o forte arcade (reacao.ts): força 1 = um forte */
export const P97 = 0.1202;
export const SOCO = { porForca: 0.35, decai: 2.4, raio: 0.12, fov: 3.6, medio: 0.5, forte: 0.8, fortissimo: 1, fim: 0.75 } as const;
export const TREMOR = { porForca: 0.02, teto: 0.09, decai: 0.22, roll: 0.9, pitch: 0.35, medio: 0.03, forte: 0.045, fortissimo: 0.07, fim: 0.07 } as const;

/** Impulso → força do arena (0 a 1,5): 1 no p97. */
export const forcaDoImpulso = (impulso: number, p97 = P97): number => (impulso > 0 ? Math.min(1.5, impulso / p97) : 0);

export class Abalo {
  /** 0 a 1 */
  soco = 0;
  /** rad (amplitude do roll antes do fator 0,9) */
  tremor = 0;
  /** relógio das senoides, s de parede */
  t = 0;
  private readonly p97: number;

  constructor(p97 = P97) { this.p97 = p97; }

  /**
   * Um choque bey × bey: soma proporcional; do médio para cima há um piso, de propósito (no arena o soco satura sem querer,
   * pela repetição do choque durante o hitstop, "várias vezes por troca": aqui o médio faz esse papel).
   */
  choque(impulso: number, nivel: Nivel): void {
    const f = forcaDoImpulso(impulso, this.p97);
    this.soco = Math.min(1, this.soco + SOCO.porForca * f);
    this.tremor = Math.min(TREMOR.teto, this.tremor + TREMOR.porForca * f);
    if (nivel >= 2) {
      this.soco = Math.max(this.soco, nivel >= 4 ? SOCO.fortissimo : nivel >= 3 ? SOCO.forte : SOCO.medio);
      this.tremor = Math.max(this.tremor, nivel >= 4 ? TREMOR.fortissimo : nivel >= 3 ? TREMOR.forte : TREMOR.medio);
    }
  }

  /** Batida forte de outra coisa (parede, saída): só o piso pedido. */
  pancada(soco: number, tremor: number): void {
    this.soco = Math.max(this.soco, Math.min(1, soco));
    this.tremor = Math.max(this.tremor, Math.min(TREMOR.teto, tremor));
  }

  /** Fim da rodada (arena.ts:601-605). */
  fim(): void { this.pancada(SOCO.fim, TREMOR.fim); }

  /** Decaimento linear em tempo de parede: soco 1 → 0 em ~0,42 s, tremor 0,09 → 0 em ~0,41 s. */
  passo(dtReal: number): void {
    this.t += dtReal;
    this.soco = Math.max(0, this.soco - SOCO.decai * dtReal);
    this.tremor = Math.max(0, this.tremor - TREMOR.decai * dtReal);
  }

  /** rad, em volta do eixo de visão */
  roll(): number { return this.tremor > 1e-4 ? Math.sin(this.t * 47) * this.tremor * TREMOR.roll : 0; }
  /** rad, em volta do eixo horizontal da câmera */
  pitch(): number { return this.tremor > 1e-4 ? Math.sin(this.t * 31 + 1.7) * this.tremor * TREMOR.pitch : 0; }

  limpar(): void { this.soco = 0; this.tremor = 0; }
}
