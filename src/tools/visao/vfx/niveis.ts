// claude---(vfx)
// Níveis de impacto: do número medido (impulso do choque, força do estádio) ao nível, pelos limiares de
// data/vfx/impactos.ts (percentis medidos, ver o arquivo). Puro: sem three, sem sim.

import type { VfxImpactos } from '../../../content/esquemas.ts';

export const NIVEIS = ['toque', 'leve', 'médio', 'forte', 'fortíssimo'] as const;
export type Nivel = 0 | 1 | 2 | 3 | 4;

/** Cada limiar é o menor valor do nível; abaixo de `leve` é só um toque. */
export interface Limiares { readonly leve: number; readonly medio: number; readonly forte: number; readonly fortissimo: number }

export interface LimiaresVfx {
  /** impulso normal de um choque bey × bey, N·s */
  readonly impulsoBeyBey: Limiares;
  /** força de contato roda × estádio, N */
  readonly forcaEstadio: Limiares;
  /** abaixo disto (m/s) a ponta não levanta poeira */
  readonly deslizamentoMinimo: number;
}

export const limiaresDe = (v: VfxImpactos): LimiaresVfx => ({
  impulsoBeyBey: v.impulsoBeyBey, forcaEstadio: v.forcaEstadio, deslizamentoMinimo: v.deslizamentoMinimoMs,
});

/** Valor exatamente no limiar já é do nível de cima; NaN ou negativo é toque. */
export function classificar(valor: number, l: Limiares): Nivel {
  if (!(valor >= l.leve)) return 0;
  if (valor < l.medio) return 1;
  if (valor < l.forte) return 2;
  return valor < l.fortissimo ? 3 : 4;
}
