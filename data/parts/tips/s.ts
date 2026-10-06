// claude---(beys-novos)
import { faixa, faixaMm, fonte, g, tip } from '../../../src/content/autoria.ts';

export default tip({
  id: 's',
  nome: 'Performance Tip S (Sharp / Spike)',
  massa: g(
    0.6,
    fonte('fandom', 'Performance Tip - Spike: https://beyblade.fandom.com/wiki/Performance_Tip_-_Spike', 'Beywiki também dá 0,6 g (Flame_Sagittario_C145S)')
  ),
  geometria: 'bo-s',
  forma: 'afiada',
  raio: faixaMm(
    0.5, 1.0,
    fonte(
      'estimativa', 'dump BO_S: ápice e 1º anel em r 0,81, y 0,24 (como na ES)',
      'a esfera pelos dois dá 1,49 mm, mas a malha (ápice num vértice só) não resolve a ponta; a mesma faixa da ES'
    )
  ),
  atrito: faixa(0.10, 0.45, fonte('literatura', 'POM × PA; ABS × aço')),
  raioGiro: faixaMm(0.01, 0.3, fonte('design', 'arcade: a ponta gasta menos giro', 'estimativa real: 0.05–0.3 mm')),
});
