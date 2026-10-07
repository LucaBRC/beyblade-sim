// claude---(vfx-opus)
// As direções de arte do VFX, na ordem em que a tecla V as alcança depois dos 3 looks antigos.
import { ANIME } from './anime.ts';
import { IMPACTO } from './impacto.ts'; // claude---(impacto-arena) o look padrão vem primeiro
import { EPICO } from './epico.ts'; // claude---(vfx-epico)

/** claude---(vfx-epico) ?epico=1: a direção padrão (D) ganha as partículas (epico.ts); a mesma sigla, então o look de impacto segue inteiro */
export const epicoNaUrl = (busca: string): boolean => new URLSearchParams(busca).get('epico') === '1';
const D = typeof location !== 'undefined' && epicoNaUrl(location.search) ? EPICO : IMPACTO;
import { GRAFISMO } from './grafismo.ts';
import { TRANSMISSAO } from './transmissao.ts';
import { CORTE_METAL_FIGHT } from './corte-metal-fight.ts'; // claude---(vfx-gemini-a) novo look
import { FAISCA_POEIRA } from './faisca-poeira.ts'; // claude---(vfx-gemini-b)
import type { Direcao } from './direcao.ts';

import { METAL } from './metal.ts'; // claude---(vfx-astra)
import { PARTICULAS_QUARKS } from './quarks.ts'; // claude---(vfx-quarks)
import { GOLPE_MANGA } from './golpe-manga.ts'; // claude---(vfx-bonitos)
import { ENERGIA } from './energia.ts'; // claude---(vfx-bonitos)

// claude---(vfx-quarks)
export const DIRECOES: readonly Direcao[] = [D, ANIME, TRANSMISSAO, GRAFISMO, METAL, CORTE_METAL_FIGHT, FAISCA_POEIRA, PARTICULAS_QUARKS,
  GOLPE_MANGA, ENERGIA]; // claude---(vfx-bonitos) os looks novos entram no fim: o padrão (D) não muda
