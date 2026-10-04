// claude---(assets-l1b)
import { faixa, faixaMm, fonte, g, tip } from '../../../src/content/autoria.ts';

export default tip({
  id: 'eds',
  nome: 'Performance Tip EDS (Eternal Defense Sharp / Spike)',
  massa: g(1.1, fonte('fandom', 'Performance Tip - Eternal Defense Spike: https://beyblade.fandom.com/wiki/Performance_Tip_-_Eternal_Defense_Sharp', 'Weight=1.1 grams (infobox, wikitext pela API, 03-10-2026)')),
  geometria: 'bo-eds',
  // afiada e solta, como a ES (Fandom: "a free-spinning variant of Defense Spike, in the same vein as Eternal Spike")
  forma: 'afiada',
  raio: faixaMm(0.5, 1.0, fonte('estimativa', 'dump BO_EDS: ápice e 1º anel em r 0,54, y 0,46 (esfera de 0,55 mm); 2º anel em r 1,13, y 0,72 (1,25 mm)',
    'a malha não resolve a ponta; a mesma faixa da ES e da DS')),
  atrito: faixa(0.10, 0.45, fonte('literatura', 'POM × PA; ABS × aço')),
  raioGiro: faixaMm(0.01, 0.3, fonte('design', 'arcade: a ponta gasta menos giro', 'estimativa real: 0.05–0.3 mm')),
  solta: true,
  atritoInterno: faixa(0.05, 0.30, fonte('literatura', 'POM × PA, eixo sem rolamento')),
  raioInterno: faixaMm(0.5, 1.5, fonte('estimativa', 'eixo metálico da ponta solta, como na ES')),
});
