// claude---(dados-slice)
import { faixa, faixaMm, fonte, g, tip } from '../../../src/content/autoria.ts';

export default tip({
  id: 'es',
  nome: 'Performance Tip ES (Eternal Sharp)',
  massa: g(
    1.0,
    fonte(
      'fandom', 'Performance Tip ES (Eternal Sharp): https://beyblade.fandom.com/wiki/Performance_Tip_-_Eternal_Spike',
      'Beywiki também dá 1,0 g (Flame_Libra_T125ES)'
    )
  ),
  geometria: 'bo-es',
  forma: 'afiada',
  raio: faixaMm(0.5, 1.0, fonte('estimativa', 'dump: r ≈ 0,7 mm no fundo')),
  atrito: faixa(0.10, 0.45, fonte('literatura', 'POM × PA; ABS × aço')),
  raioGiro: faixaMm(0.01, 0.3, fonte('design', 'arcade: a ponta gasta menos giro', 'estimativa real: 0.05–0.3 mm')), // claude---(arcade)
  // claude---(tirar-ponta-solta) bônus de E do v3 da antiga ponta solta; não é física (μi de antes: 0.175, fora do sim)
  estabilidadeLivre: faixa(
    0.60 / (1 + (0.175 / 0.08) ** 2), 0.60 / (1 + (0.175 / 0.08) ** 2),
    fonte(
      'design', 'atributos v3: bônus de estabilidade da antiga ponta solta',
      'não é física; a mesma expressão de antes, 0,60/(1+(μi/0,08)²), para o Arcade não mudar'
    )
  ),
});
