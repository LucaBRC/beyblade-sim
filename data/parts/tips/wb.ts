// claude---(dados-slice)
import { faixa, faixaMm, fonte, g, tip } from '../../../src/content/autoria.ts';

export default tip({
  id: 'wb',
  nome: 'Performance Tip WB (Wide Ball)',
  massa: g(
    0.6,
    fonte(
      'fandom', 'Performance Tip WB (Wide Ball): https://beyblade.fandom.com/wiki/Performance_Tip_-_Wide_Ball',
      'Beywiki dá 0,7 g (Rock_Leone_145WB); usado o do Fandom'
    )
  ),
  geometria: 'bo-wb',
  forma: 'bola',
  raio: faixaMm(
    4.475, 4.72,
    fonte(
      'fandom', 'Performance Tip - Wide Ball: https://beyblade.fandom.com/wiki/Performance_Tip_-_Wide_Ball',
      'raio de curvatura: 4,475 pela largura; 4,72 pelo perfil do dump'
    )
  ),
  atrito: faixa(0.10, 0.45, fonte('literatura', 'POM × PA; ABS × aço')),
  raioGiro: faixaMm(0.02, 1.0, fonte('design', 'arcade: a ponta gasta menos giro', 'estimativa real: 0.2–1.0 mm')), // claude---(arcade)
});
