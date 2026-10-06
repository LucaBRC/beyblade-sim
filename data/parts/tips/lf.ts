// claude---(dados-slice)
import { faixa, faixaMm, fonte, g, mm, tip } from '../../../src/content/autoria.ts';

export default tip({
  id: 'lf',
  nome: 'Performance Tip LF (Left Flat)',
  massa: g(0.7, fonte('fandom', 'Performance Tip LF (Left Flat): https://beyblade.fandom.com/wiki/Performance_Tip_-_Left_Flat')),
  geometria: 'bo-lf',
  forma: 'flat',
  raio: mm(
    2.66,
    fonte(
      'dump-3ds', 'BO_LF',
      'claude---(raio-face) a_face: fim da face plana (2,4–2,8 por azimute; o fundo é estrela de 6 pontas; o STL concorda). O raio externo era 3,0'
    )
  ),
  atrito: faixa(0.10, 0.45, fonte('literatura', 'POM × PA; ABS × aço')),
  raioGiro: faixaMm(0.02, 0.5, fonte('design', 'arcade: a ponta gasta menos giro', 'estimativa real: 0.1–0.5 mm')), // claude---(arcade)
});
