// claude---(beys-lote-a)
import { faixa, faixaMm, fonte, g, tip } from '../../../src/content/autoria.ts';

export default tip({
  id: 'jb',
  nome: 'Performance Tip JB (Jog Ball)',
  massa: g(
    0.6,
    fonte(
      'fandom', 'Performance Tip - Jog Ball: https://beyblade.fandom.com/wiki/Performance_Tip_-_Jog_Ball',
      'Beywiki dá 0,7 g (Rock_Escolpio_T125JB); usado o do Fandom'
    )
  ),
  geometria: 'bo-jb',
  forma: 'bola',
  // raio de curvatura: a malha é uma bola lisa do tamanho da WB; os espinhos pequenos da peça real (Beywiki) só estão no
  // mapa de normais (BO_JB_N.png), então ficam de fora: o sim vê uma bola lisa
  raio: faixaMm(4.0, 4.62, fonte('dump-3ds', 'BO_JB',
    'esfera pelo ápice e por cada anel do fundo: 4,00 (r 1,17, y 0,17), 4,52 (r 2,20, y 0,57), 4,62 (r 3,26, y 1,35 e r 4,14, y 2,57)')),
  atrito: faixa(0.10, 0.45, fonte('literatura', 'POM × PA; ABS × aço')),
  raioGiro: faixaMm(0.02, 1.0, fonte('design', 'arcade: a ponta gasta menos giro', 'estimativa real: 0.2–1.0 mm')),
});
