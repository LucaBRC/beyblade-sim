// claude---(dados-slice)
import { faixa, faixaMm, fonte, g, mm, tip } from '../../../src/content/autoria.ts';

export default tip({
  id: 'rf',
  nome: 'Performance Tip RF (Rubber Flat)',
  massa: g(
    0.8,
    fonte(
      'fandom', 'Performance Tip RF (Rubber Flat): https://beyblade.fandom.com/wiki/Performance_Tip_-_Rubber_Flat',
      'Beywiki também dá 0,8 g (Storm_Pegasis_105RF)'
    )
  ),
  geometria: 'bo-rf',
  forma: 'borracha',
  // claude---(raio-face) a_face entre as duas malhas; fora da lista do calibrar, então resolve no meio (1,89 mm, o "1,9" que o dono aceitou em 03-10)
  raio: faixaMm(
    1.73, 2.05,
    fonte(
      'stl', 'malhas Hjekydell (1,73) e WeldedMetal (2,05, arco da borda 0,6 mm)',
      'a_face: fim da face plana; raio externo 2,65 nelas e 5,55/2 na Fandom; sem medida física'
    )
  ),
  atrito: faixa(0.6, 1.0, fonte('estimativa', 'borracha × plástico')),
  raioGiro: faixaMm(0.02, 0.5, fonte('design', 'arcade: a ponta gasta menos giro', 'estimativa real: 0.1–0.5 mm')), // claude---(arcade)
});
