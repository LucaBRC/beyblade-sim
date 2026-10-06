// claude---(beys-lote-a)
import { faixa, faixaMm, fonte, g, tip } from '../../../src/content/autoria.ts';

export default tip({
  id: 'q',
  nome: 'Performance Tip Q (Quake)',
  massa: g(
    0.6,
    fonte(
      'fandom', 'Performance Tip - Quake (Metal Saga): https://beyblade.fandom.com/wiki/Performance_Tip_-_Quake_(Metal_Saga)',
      'Beywiki também dá 0,6 g (Storm_Capricorne_M145Q, 2º molde)'
    )
  ),
  geometria: 'bo-q',
  // Plana e não bola: a Beywiki diz que a Q "performs similarly to WF in movement"; uma bola centrada faria dela uma ponta de
  // defesa. aproximação: na malha (BO_Q) a face plana é só o segmento de x 1,73 a 2,50 mm, fora do eixo; o resto do disco é
  // um declive de 26,6° (o centro fica 0,87 mm acima do chão). O sim põe um disco centrado: de pé, o bey apoia no eixo, e
  // não no segmento; sem os saltos. A malha parece o 1º molde (quase sem face plana); a massa e a Beywiki são do 2º.
  forma: 'flat',
  raio: faixaMm(2.5, 3.0, fonte('dump-3ds', 'BO_Q',
    'a_face: fim da face plana, 2,50 a 2,52 mm (vértices do segmento plano); 3,0: Beywiki (Storm_Capricorne_M145Q) Tip Width 6 mm')),
  atrito: faixa(0.10, 0.45, fonte('literatura', 'POM × PA; ABS × aço')),
  raioGiro: faixaMm(0.02, 0.5, fonte('design', 'arcade: a ponta gasta menos giro', 'estimativa real: 0.1–0.5 mm')),
});
