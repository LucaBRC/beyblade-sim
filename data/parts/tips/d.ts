// claude---(beys-lote-b)
import { faixa, faixaMm, fonte, g, tip } from '../../../src/content/autoria.ts';

export default tip({
  id: 'd',
  nome: 'Performance Tip D (Defense)',
  massa: g(
    0.7,
    fonte(
      'fandom', 'Performance Tip - Defense: https://beyblade.fandom.com/wiki/Performance_Tip_-_Defense',
      'Beywiki dá 0,68 g (Vulcan_Horuseus_145D); usado o do Fandom'
    )
  ),
  geometria: 'bo-d',
  forma: 'bola',
  // raio de curvatura: a malha só tem o ápice e a borda da ponta (como a SD)
  raio: faixaMm(8.18, 8.34, fonte('dump-3ds', 'BO_D',
    'esfera pelo ápice e pela borda (r 4,50, y 1,35): 8,18; Beywiki (Vulcan_Horuseus_145D): Tip Width 8,94 e Full − Tip Height 1,30 mm dão 8,34')),
  atrito: faixa(0.10, 0.45, fonte('literatura', 'POM × PA; ABS × aço')),
  raioGiro: faixaMm(0.02, 1.0, fonte('design', 'arcade: a ponta gasta menos giro', 'estimativa real: 0.2–1.0 mm')),
});
