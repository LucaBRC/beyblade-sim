// claude---(vfx-opus)
// As direções de arte do VFX, na ordem em que a tecla V as alcança depois dos 3 looks antigos.
import { ANIME } from './anime.ts';
import { IMPACTO } from './impacto.ts'; // claude---(impacto-arena) o look padrão vem primeiro
import { GRAFISMO } from './grafismo.ts';
import { TRANSMISSAO } from './transmissao.ts';
import { FAISCA_POEIRA } from './faisca-poeira.ts'; // claude---(vfx-gemini-b)
import type { Direcao } from './direcao.ts';

export const DIRECOES: readonly Direcao[] = [IMPACTO, ANIME, TRANSMISSAO, GRAFISMO, FAISCA_POEIRA]; // claude---(vfx-gemini-b)
