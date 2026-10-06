// claude---(beys-lote-b)
import { faixa, faixaMm, fonte, g, mm, tip } from '../../../src/content/autoria.ts';

export default tip({
  id: 'hf',
  nome: 'Performance Tip HF (Hole Flat)',
  massa: g(
    0.6,
    fonte(
      'fandom', 'Performance Tip - Hole Flat: https://beyblade.fandom.com/wiki/Performance_Tip_-_Hole_Flat',
      'Beywiki dá 0,5 g (Thermal_Lacerta_WA130HF); usado o do Fandom'
    )
  ),
  geometria: 'bo-hf',
  forma: 'flat',
  // a_face (fim da face plana), como na LF. O furo do centro (r 1,20) fica de fora: o modelo é um disco cheio.
  raio: mm(1.80, fonte('dump-3ds', 'BO_HF',
    'a_face: a face plana é o anel de r 1,20 a 1,80 em y 0 (de revolução); o chanfro sobe até r 2,01 em y 0,27. Beywiki (Thermal_Lacerta_WA130HF): Tip Width 4,01 mm (r 2,005, com o chanfro), furo 2,27 mm')),
  atrito: faixa(0.10, 0.45, fonte('literatura', 'POM × PA; ABS × aço')),
  raioGiro: faixaMm(0.02, 0.5, fonte('design', 'arcade: a ponta gasta menos giro', 'estimativa real: 0.1–0.5 mm')),
});
