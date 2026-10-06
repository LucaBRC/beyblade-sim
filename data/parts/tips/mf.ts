// claude---(assets-l1b)
import { faixa, faixaMm, fonte, g, mm, tip } from '../../../src/content/autoria.ts';

export default tip({
  id: 'mf',
  nome: 'Performance Tip MF (Metal Flat)',
  massa: g(
    1.1,
    fonte(
      'fandom', 'Performance Tip - Metal Flat: https://beyblade.fandom.com/wiki/Performance_Tip_-_Metal_Flat',
      'Weight=1.1 grams (infobox, wikitext pela API, 03-10-2026)'
    )
  ),
  geometria: 'bo-mf',
  forma: 'flat',
  // a_face: disco plano de r 1,54 em y 0,01; o chanfro sobe até r 1,98 em y 0,32 (dump BO_MF, igual ao STL do dono)
  raio: mm(1.54, fonte('dump-3ds', 'BO_MF', 'a_face: fim da face plana (r 1,54); o chanfro até r 1,98 só desenha a peça')),
  // metal × plástico do estádio: mais aderência que o plástico, mas "less friction" que a borracha (Fandom: "metal has more traction than plastic flat tips ...
  // more speed due to less friction")
  atrito: faixa(0.10, 0.45, fonte('literatura', 'POM × PA; ABS × aço')),
  raioGiro: faixaMm(0.02, 0.5, fonte('design', 'arcade: a ponta gasta menos giro', 'estimativa real: 0.1–0.5 mm')),
});
