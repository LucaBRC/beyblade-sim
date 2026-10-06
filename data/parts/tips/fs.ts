// claude---(beys-novos)
import { faixa, faixaMm, fonte, g, tip } from '../../../src/content/autoria.ts';

export default tip({
  id: 'fs',
  nome: 'Performance Tip FS (Flat Sharp / Flat Spike)',
  massa: g(
    0.6,
    fonte(
      'fandom', 'Performance Tip - Flat Spike: https://beyblade.fandom.com/wiki/Performance_Tip_-_Flat_Spike', 'Beywiki também dá 0,6 g (Dark_Wolf_DF145FS)'
    )
  ),
  geometria: 'bo-fs',
  // Afiada, não plana: Fandom e Beywiki dizem que de pé o bey gira na ponta afiada do centro; no dump o ápice fica 0,26 a
  // 0,33 mm abaixo do anel plano (r 0,79 a 1,70), que só toca com o bey inclinado ≥ 8,7° (atan(0,26/1,70)). O sim não tem
  // forma combinada: a fase plana (a = 1,70 mm) fica de fora.
  forma: 'afiada',
  raio: faixaMm(
    0.5, 1.0,
    fonte(
      'estimativa', 'dump BO_FS: ápice e 1º anel em r 0,79, y 0,33 (como na ES)',
      'a esfera pelos dois dá 1,11 mm, mas a malha não resolve a ponta; a mesma faixa da ES'
    )
  ),
  atrito: faixa(0.10, 0.45, fonte('literatura', 'POM × PA; ABS × aço')),
  raioGiro: faixaMm(0.01, 0.3, fonte('design', 'arcade: a ponta gasta menos giro', 'estimativa real: 0.05–0.3 mm')),
});
