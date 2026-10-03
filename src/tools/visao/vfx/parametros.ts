// claude---(vfx)
// Tabelas de receita (a olho, ajustáveis): o que cada nível e cada par de materiais produz. Os LIMIARES dos
// níveis não estão aqui: vêm dos percentis medidos em data/vfx/impactos.ts. Unidades SI; o estádio tem ~0,3 m.

import type { Material } from '../../../sim/bey-spec.ts';

// claude---(vfx-gemini)
export type RGB = readonly [number, number, number];

export interface ParametrosNivel {
  /** faíscas de um choque metal × metal */
  readonly faiscas: number;
  /** velocidade média da faísca, m/s */
  readonly velocidade: number;
  /** vida da faísca, s */
  readonly vida: number;
  /** comprimento do risco da faísca, m */
  readonly comprimento: number;
  /** cor base da faísca no nível (R, G, B) */
  readonly corFaisca: RGB;
  /** raio do flash, m (0 = sem flash) */
  readonly flash: number;
  /** anéis de choque e o raio do maior, m */
  readonly aneis: number;
  readonly anelRaio: number;
  /** nuvenzinhas de poeira/borracha e o tamanho delas, m */
  readonly fumaca: number;
  readonly fumacaTam: number;
  /** tremor de câmera, m */
  readonly tremor: number;
  /** hitstop do render, s de parede (a física não para) */
  readonly hitstop: number;
  /** clarão de tela, 0 a 1 */
  readonly clarao: number;
}

const n = (faiscas: number, velocidade: number, vida: number, comprimento: number, corFaisca: RGB, flash: number, aneis: number,
  anelRaio: number, fumaca: number, fumacaTam: number, tremor: number, hitstop: number, clarao: number): ParametrosNivel =>
  ({ faiscas, velocidade, vida, comprimento, corFaisca, flash, aneis, anelRaio, fumaca, fumacaTam, tremor, hitstop, clarao });

// claude---(vfx-gemini)
/** Índice = nível (toque, leve, médio, forte, fortíssimo). Leve = alaranjado/escuro, Forte = branco-amarelo/quente. */
export const NIVEL: readonly ParametrosNivel[] = [
  n(2, 0.2, 0.12, 0.002, [1.0, 0.4, 0.1], 0, 0, 0, 0, 0.002, 0, 0, 0),
  n(8, 0.3, 0.16, 0.003, [1.0, 0.5, 0.1], 0, 0, 0, 1, 0.0025, 0, 0, 0),
  n(26, 0.45, 0.22, 0.004, [1.0, 0.7, 0.2], 0.004, 0, 0, 2, 0.003, 0, 0, 0),
  n(80, 0.6, 0.3, 0.005, [1.0, 0.9, 0.5], 0.007, 2, 0.018, 4, 0.004, 0.0006, 0.04, 0.12),
  n(220, 0.9, 0.4, 0.007, [1.0, 1.0, 0.8], 0.014, 3, 0.035, 8, 0.005, 0.0025, 0.09, 1),
];

export type Classe = 'faisca' | 'borracha' | 'misto' | 'plastico';
// claude---(vfx-gemini)
export interface Mult {
  readonly faiscas: number;
  readonly vidaFaisca: number;
  readonly compFaisca: number;
  readonly corFaisca: RGB; // Multiplicador para a cor (R, G, B)
  readonly fumaca: number;
  readonly aneis: number;
  readonly flash: number;
}

/** Quanto de cada efeito o par de materiais do choque dá (1 = a tabela do nível). */
// claude---(vfx-gemini)
export const CLASSE: Readonly<Record<Classe, Mult>> = {
  faisca: { faiscas: 1, vidaFaisca: 1, compFaisca: 1, corFaisca: [1, 1, 1], fumaca: 0.5, aneis: 1, flash: 1 },
  borracha: { faiscas: 0, vidaFaisca: 0, compFaisca: 0, corFaisca: [0, 0, 0], fumaca: 2.2, aneis: 1.6, flash: 0.4 },
  misto: { faiscas: 0.3, vidaFaisca: 0.6, compFaisca: 0.6, corFaisca: [1, 0.6, 0.2], fumaca: 1, aneis: 0.6, flash: 0.6 }, // mais curtas e alaranjadas
  plastico: { faiscas: 0, vidaFaisca: 0, compFaisca: 0, corFaisca: [0, 0, 0], fumaca: 1.3, aneis: 0.8, flash: 0.5 },
};

export function classeDe(m: readonly [Material, Material]): Classe {
  if (m[0] === 'borracha' || m[1] === 'borracha') return 'borracha';
  if (m[0] === 'metal' && m[1] === 'metal') return 'faisca';
  return m[0] === 'metal' || m[1] === 'metal' ? 'misto' : 'plastico';
}

/** Nuvenzinhas por segundo de contato com o estádio, por nível da força (a poeira do raspão). */
export const POEIRA: readonly number[] = [8, 24, 50, 150, 400];
