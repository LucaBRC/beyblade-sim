// claude---(beys-lote-b)
import { faixa, faixaMm, fonte, g, mm, tip } from '../../../src/content/autoria.ts';

export default tip({
  id: 'hf-s',
  nome: 'Performance Tip HF/S (Hole Flat/Sharp)',
  massa: g(0.9, fonte('fandom', 'Performance Tip - Hole Flat/Spike: https://beyblade.fandom.com/wiki/Performance_Tip_-_Hole_Flat/Spike', 'Beywiki também dá 0,9 g (Wind_Aquario_100HF/S)')),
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
  // claude---(leva-dump-soltas) Modo S (BO_HF_S_S, a afiada de fora): o modo padrão continua o HF. Só o contato muda, como nas variantes do D:D.
  // aproximação: no modo S a afiada fica 1,06 mm abaixo da face (a malha BO_HF_S_S tem o ápice em y 0,006 e o anel da face em y 1,066; no modo HF o anel
  // fica em y 0,04), e o bey ficaria 1,03 mm mais alto sobre a ponta; o jogo tem uma malha só, na pose do modo HF, então essa altura não muda (a diferença
  // de 1 mm no hR não é enxergada pelo sim com o bey de pé, e o modo troca só a forma do contato)
  variantes: {
    s: {
      forma: 'afiada',
      raio: faixaMm(0.5, 1.0, fonte('estimativa', 'dump BO_HF_S_S: ápice em r 0 e 1º anel em r 1,47, y 0,586 (cone de 21,7° com a horizontal)', 'a esfera pelos dois dá 1,86 mm, mas a malha não resolve a ponta; a mesma faixa da S e da ES')),
      atrito: faixa(0.10, 0.45, fonte('literatura', 'POM × PA; ABS × aço')),
      raioGiro: faixaMm(0.01, 0.3, fonte('design', 'arcade: a ponta gasta menos giro', 'estimativa real: 0.05–0.3 mm')),
    },
  },
});
