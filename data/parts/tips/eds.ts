// claude---(assets-l1b)
import { faixa, faixaMm, fonte, g, tip } from '../../../src/content/autoria.ts';

export default tip({
  id: 'eds',
  nome: 'Performance Tip EDS (Eternal Defense Sharp / Spike)',
  massa: g(
    1.1,
    fonte(
      'fandom', 'Performance Tip - Eternal Defense Spike: https://beyblade.fandom.com/wiki/Performance_Tip_-_Eternal_Defense_Sharp',
      'Weight=1.1 grams (infobox, wikitext pela API, 03-10-2026)'
    )
  ),
  geometria: 'bo-eds',
  // afiada, como a ES (a parte solta não é modelada: mecanismo retirado em 06-10-2026, claude---(tirar-ponta-solta)) (Fandom: "a free-spinning variant of
  // Defense Spike, in the same vein as Eternal Spike")
  forma: 'afiada',
  raio: faixaMm(0.5, 1.0, fonte('estimativa', 'dump BO_EDS: ápice e 1º anel em r 0,54, y 0,46 (esfera de 0,55 mm); 2º anel em r 1,13, y 0,72 (1,25 mm)',
    'a malha não resolve a ponta; a mesma faixa da ES e da DS')),
  atrito: faixa(0.10, 0.45, fonte('literatura', 'POM × PA; ABS × aço')),
  raioGiro: faixaMm(0.01, 0.3, fonte('design', 'arcade: a ponta gasta menos giro', 'estimativa real: 0.05–0.3 mm')),
  // claude---(tirar-ponta-solta) bônus de E do v3 da antiga ponta solta; não é física (μi de antes: 0.175, fora do sim)
  estabilidadeLivre: faixa(
    0.60 / (1 + (0.175 / 0.08) ** 2), 0.60 / (1 + (0.175 / 0.08) ** 2),
    fonte(
      'design', 'atributos v3: bônus de estabilidade da antiga ponta solta',
      'não é física; a mesma expressão de antes, 0,60/(1+(μi/0,08)²), para o Arcade não mudar'
    )
  ),
});
