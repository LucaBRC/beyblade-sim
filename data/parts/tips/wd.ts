// claude---(earth-eagle)
import { faixa, faixaMm, fonte, g, tip } from '../../../src/content/autoria.ts';

export default tip({
  id: 'wd',
  nome: 'Performance Tip WD (Wide Defense)',
  massa: g(
    0.8,
    fonte(
      'fandom', 'Performance Tip - Wide Defense: https://beyblade.fandom.com/wiki/Performance_Tip_-_Wide_Defense',
      'Beywiki dá 0,7 g (Earth_Aquila_145WD); usado o do Fandom'
    )
  ),
  geometria: 'bo-wd',
  forma: 'bola',
  // raio de curvatura: a malha só tem o ápice, um anel e a borda da ponta
  raio: faixaMm(6.45, 10.8, fonte('dump-3ds', 'BO_WD',
    '6,45: esfera pelo ápice e pelo anel em r 4,05, y 1,43; 10,8: pelo ápice e pela borda em r 7,0, y 2,58')),
  atrito: faixa(0.10, 0.45, fonte('literatura', 'POM × PA; ABS × aço')),
  raioGiro: faixaMm(0.02, 1.0, fonte('design', 'arcade: a ponta gasta menos giro', 'estimativa real: 0.2–1.0 mm')),
});
