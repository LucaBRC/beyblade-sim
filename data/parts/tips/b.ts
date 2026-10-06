// claude---(beys-lote-a)
import { faixa, faixaMm, fonte, g, tip } from '../../../src/content/autoria.ts';

export default tip({
  id: 'b',
  nome: 'Performance Tip B (Ball)',
  massa: g(
    0.6, fonte('fandom', 'Performance Tip - Ball: https://beyblade.fandom.com/wiki/Performance_Tip_-_Ball', 'Beywiki também dá 0,6 g (Clay_Aries_ED145B)')
  ),
  geometria: 'bo-b',
  forma: 'bola',
  // raio de curvatura: na malha a ponta é uma semiesfera
  raio: faixaMm(2.97, 3.0, fonte('dump-3ds', 'BO_B',
    '3,00: a esfera pelo ápice passa pelos três anéis do fundo (r 1,50, y 0,40; r 2,60, y 1,50; r 3,00, y 3,00); Beywiki (Clay_Aries_ED145B): Tip Width 5,88 e Full − Tip Height 3,01 mm dão 2,97')),
  atrito: faixa(0.10, 0.45, fonte('literatura', 'POM × PA; ABS × aço')),
  raioGiro: faixaMm(0.02, 1.0, fonte('design', 'arcade: a ponta gasta menos giro', 'estimativa real: 0.2–1.0 mm')),
});
