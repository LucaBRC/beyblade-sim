// claude---(beys-novos)
import { faixa, faixaMm, fonte, g, tip } from '../../../src/content/autoria.ts';

export default tip({
  id: 'sd',
  nome: 'Performance Tip SD (Semi-Defense)',
  massa: g(
    0.6,
    fonte(
      'fandom', 'Performance Tip - Semi-Defense: https://beyblade.fandom.com/wiki/Performance_Tip_-_Semi-Defense',
      'Beywiki dá 0,5 g (Dark_Bull_H145SD); usado o do Fandom'
    )
  ),
  geometria: 'bo-sd',
  forma: 'bola',
  // raio de curvatura: a malha só tem o ápice e a borda da ponta
  raio: faixaMm(6.32, 6.68, fonte('dump-3ds', 'BO_SD',
    'esfera pelo ápice e pela borda (r 3,49, y 1,05): 6,32; Beywiki (Dark_Bull_H145SD): Tip Width 7,0 e Full − Tip Height 0,99 mm dão 6,68')),
  atrito: faixa(0.10, 0.45, fonte('literatura', 'POM × PA; ABS × aço')),
  raioGiro: faixaMm(0.02, 1.0, fonte('design', 'arcade: a ponta gasta menos giro', 'estimativa real: 0.2–1.0 mm')),
});
