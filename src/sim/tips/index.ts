// claude---(sim-pontas)
// Uma ponta por forma. Forma nova: arquivo novo nesta pasta + 1 linha aqui + teste.
// O tipo Record<FormaPonta, …> faz o tsc acusar a forma que ficou sem modelo.

import type { FormaPonta } from '../bey-spec.ts';
import type { TipModel } from './tipo.ts';
import { bola } from './bola.ts';
import { disco } from './disco.ts';

export const MODELOS: Record<FormaPonta, TipModel> = {
  flat: disco,
  borracha: disco, // por enquanto a borracha muda só os números (atrito alto); a deformação vem depois
  bola,
  afiada: bola,
};
