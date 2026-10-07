// claude---(testes-camadas) A massa real de cada peça (g), a tabela do geometrias.pesado.test.ts (densidade) e do geometrias.test.ts (inventário).
import { MASSA_G as MASSA_BASE } from './massas.ts'; // claude---(integra-assets)
import { MASSA_LEVA_DUMP_COMBOS } from './massas-leva-dump-combos.ts'; // claude---(leva-dump-combos)
import { MASSA_ASSETS } from './massas-assets.ts'; // claude---(integra-assets)
import { MASSA_LEVA_REX_SERPENT } from './massas-leva-rex-serpent.ts'; // claude---(leva-rex-serpent)
import { MASSA_DUMP_SOLTAS } from './massas-dump-soltas.ts'; // claude---(leva-dump-soltas)
import { MASSA_THINGIVERSE } from './massas-thingiverse.ts'; // claude---(leva-thingiverse)
import { MASSA_METAL_PECAS } from './massas-metal-pecas.ts'; // claude---(metal-pecas)
import { MASSA_LEVA_EVOLUTION_DS } from './massas-leva-evolution-ds.ts'; // claude---(leva-evolution-ds)

/** Massa real de cada peça, g (tests/pipeline/massas.ts, as dos assets do dono em massas-assets.ts). */ // claude---(integra-assets)
// claude---(leva-v2-a) Storm Aquario v2: a massa e a fonte são as das peças da v1 (Fandom, wikitext; Beywiki confere)
const MASSA_V2A: Record<string, number> = {
  // as faces v2 que copiam o dump
  'fo-pegasus-galaxy-v2': 1.0, 'fo-l-drago-meteo-v2': 1.0, 'fo-unicorno-v2': 1.0, 'fo-horuseus-v2': 1.11, 'fo-destroyer-v2': 1.0, 'fo-kerbecs-v2': 1.0,
  'fo-capricorn-v2': 1.0,
  'fo-aquario-v2': 1.0, 'cw-aquario-v2': 3.3, 'mw-storm-aquario-v2': 30.4, 'tr-100-aquario-v2': 1.0, 'bo-hf-s-v2': 0.9,
};
// claude---(juntar-6) claude---(leva-dump-combos) claude---(leva-rex-serpent)
export const MASSA_G: Record<string, number> = {
  ...MASSA_BASE, ...MASSA_ASSETS, ...MASSA_LEVA_DUMP_COMBOS, ...MASSA_LEVA_REX_SERPENT, ...MASSA_DUMP_SOLTAS, ...MASSA_THINGIVERSE, ...MASSA_LEVA_EVOLUTION_DS,
  ...MASSA_V2A, ...MASSA_METAL_PECAS, // claude---(metal-pecas)
  'cw-l-drago-assault': 4.8 // claude---(uml-drago) a massa do dado (Fandom/WBO 4,70 a 4,85 g); a malha do designer é maciça por baixo (6,1 g)
};
