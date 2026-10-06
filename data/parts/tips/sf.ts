// claude---(leva-dump-combos)
import { faixa, faixaMm, fonte, g, tip } from '../../../src/content/autoria.ts';

export default tip({
  id: 'sf',
  nome: 'Performance Tip SF (Semi-Flat)',
  massa: g(
    0.6,
    fonte(
      'fandom', 'Performance Tip - Semi-Flat: https://beyblade.fandom.com/wiki/Performance_Tip_-_Semi-Flat',
      'Beywiki também dá 0,6 g (Dark_Cancer_CH120SF), largura 15,48 mm, altura 8,96 mm e flat de 1,94 mm de diâmetro'
    )
  ),
  geometria: 'bo-sf',
  forma: 'flat',
  // a mesma face plana que a F:D usa (data/parts/tips/f-d.ts, da BO_SF); Beywiki: "a sharp tip with a flattened end", flat de 1,94 mm de diâmetro (r 0,97)
  raio: faixaMm(0.97, 1.03, fonte('dump-3ds', 'BO_SF', 'face plana até r 0,99–1,03 mm (y ≤ 0,06: 1,03); Beywiki: Flat Tip Width 1,94 mm')),
  atrito: faixa(0.10, 0.45, fonte('literatura', 'POM × PA; ABS × aço')),
  raioGiro: faixaMm(0.01, 0.3, fonte('design', 'arcade: a ponta gasta menos giro', 'estimativa real: 0.05–0.3 mm')),
});
