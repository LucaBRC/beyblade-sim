// claude---(beys-novos)
import { faixa, faixaMm, fonte, g, tip } from '../../../src/content/autoria.ts';

export default tip({
  id: 'cs',
  nome: 'Performance Tip CS (Coat Sharp / Coating Spike)',
  massa: g(
    0.8,
    fonte(
      'fandom', 'Performance Tip - Coating Spike: https://beyblade.fandom.com/wiki/Performance_Tip_-_Coating_Spike',
      'Beywiki também dá 0,8 g (Ray_Unicorno_D125CS)'
    )
  ),
  geometria: 'bo-cs',
  forma: 'afiada',
  raio: faixaMm(0.5, 1.0, fonte('estimativa',
    'dump BO_CS: ápice de plástico (malha CS0a) e anel em r 1,50, y 0,35; a borracha (CS1a) é o anel de r 1,50 a 2,48 a 0,35 mm do ápice',
    'a esfera pelo ápice e pelo anel dá 3,39 mm, mas a malha não resolve a ponta; Beywiki: Sharp Tip Width 2,79 mm; a mesma faixa da ES')),
  // atrito de borracha (pedido do briefing): fora do eixo, a ponta anda como a RF (Fandom: "act like a Rubber Flat").
  // O material do contato continua plástico: sai da forma (materialDaPontaDado), e a afiada não é borracha.
  atrito: faixa(0.6, 1.0, fonte('estimativa', 'borracha × plástico')),
  raioGiro: faixaMm(0.01, 0.3, fonte('design', 'arcade: a ponta gasta menos giro', 'estimativa real: 0.05–0.3 mm')),
});
