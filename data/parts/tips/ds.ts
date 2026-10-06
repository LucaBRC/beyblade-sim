// claude---(beys-lote-b)
import { faixa, faixaMm, fonte, g, tip } from '../../../src/content/autoria.ts';

export default tip({
  id: 'ds',
  nome: 'Performance Tip DS (Defense Sharp / Defense Spike)',
  massa: g(
    0.7,
    fonte(
      'fandom', 'Performance Tip - Defense Spike: https://beyblade.fandom.com/wiki/Performance_Tip_-_Defense_Spike',
      'Beywiki dá 0,73 g (Hell_Kerbecs_BD145DS); usado o do Fandom'
    )
  ),
  geometria: 'bo-ds',
  // Afiada, não bola: no dump a ponta afiada do centro fica abaixo do domo (anel r 1,89 a 3,14 em y 0,86; r 4,44 a 4,61 em
  // y 1,28), que só toca com o bey inclinado ≥ 15,3° (atan(0,86/3,14)). O sim não tem forma combinada: o domo fica de fora,
  // como a fase plana da FS.
  forma: 'afiada',
  raio: faixaMm(0.5, 1.0, fonte('estimativa', 'dump BO_DS: ápice e 1º anel em r 0,94, y 0,29 (como na ES)',
    'a esfera pelos dois dá 1,67 mm, mas a malha não resolve a ponta; Beywiki: Sharp Tip Width 3,80 mm; a mesma faixa da ES')),
  atrito: faixa(0.10, 0.45, fonte('literatura', 'POM × PA; ABS × aço')),
  raioGiro: faixaMm(0.01, 0.3, fonte('design', 'arcade: a ponta gasta menos giro', 'estimativa real: 0.05–0.3 mm')),
});
