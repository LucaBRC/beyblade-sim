// claude---(vfx-bonitos)
// Quais looks pedem o passe da onda de choque. O registro é pelo próprio objeto Bloom do palco (o vfx.ts repassa a
// referência do palco da direção ao posprocesso), então nenhum look antigo muda: só os bloom marcados com `comOnda`
// ganham o passe. Puro: o teste confere a lista de passes de cada look sem WebGL.

import type { Bloom } from '../looks.ts';

const MARCADOS = new WeakSet<object>();

/** Marca o bloom de um look novo: com ele ativo, o composer ganha o passe da onda. */
export function comOnda(b: Bloom): Bloom { MARCADOS.add(b); return b; }

export const pedeOnda = (b: Bloom | null): boolean => b !== null && MARCADOS.has(b);

/** Os passes do composer para este bloom, na ordem (o render direto, sem bloom, não usa o composer). */
export const nomesPasses = (b: Bloom | null): readonly string[] =>
  pedeOnda(b) ? ['render', 'bloom', 'onda', 'saida'] : ['render', 'bloom', 'saida'];
