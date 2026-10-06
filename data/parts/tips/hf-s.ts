// claude---(beys-lote-b)
import { faixa, faixaMm, fonte, g, mm, tip } from '../../../src/content/autoria.ts';

export default tip({
  id: 'hf-s',
  nome: 'Performance Tip HF/S (Hole Flat/Sharp)',
  massa: g(
    0.9,
    fonte(
      'fandom', 'Performance Tip - Hole Flat/Spike: https://beyblade.fandom.com/wiki/Performance_Tip_-_Hole_Flat/Spike',
      'Beywiki também dá 0,9 g (Wind_Aquario_100HF/S)'
    )
  ),
  // Modo HF (malha BO_HF_S_HF), o de ataque: o bey é de ataque, a Fandom dá ataque 4 no HF e 1 no S, e a Beywiki diz
  // que não há razão para usar o modo S. O modo S (BO_HF_S_S: a afiada 1,03 mm abaixo da face) fica de fora: a troca
  // de modo é entre batalhas e o sim não tem grau de liberdade interno.
  geometria: 'bo-hf-s',
  forma: 'flat',
  // a_face, como na LF. O ápice da afiada recolhida fica no centro, 0,03 mm abaixo da face: com 0,9° de inclinação a
  // face já toca, então a ponta é plana. O furo do centro (r 1,55) fica de fora: o modelo é um disco cheio.
  raio: mm(2.19, fonte('dump-3ds', 'BO_HF_S_HF',
    'a_face: a face plana é o anel de r 1,55 a 2,19 em y 0,03 (de revolução); o chanfro sobe até r 2,44 a 2,51 em y 0,61. Beywiki (Wind_Aquario_100HF/S): Tip Width 4,89 mm (r 2,445, com o chanfro)')),
  atrito: faixa(0.10, 0.45, fonte('literatura', 'POM × PA; ABS × aço')),
  raioGiro: faixaMm(0.02, 0.5, fonte('design', 'arcade: a ponta gasta menos giro', 'estimativa real: 0.1–0.5 mm')),
});
