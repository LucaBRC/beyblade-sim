// claude---(leva-dump-soltas)
import { faixa, faixaMm, fonte, g, mm, tip } from '../../../src/content/autoria.ts';

export default tip({
  id: 'f',
  nome: 'Performance Tip F (Flat)',
  massa: g(
    0.6,
    fonte(
      'fandom', 'Performance Tip - Flat: https://beyblade.fandom.com/wiki/Performance_Tip_-_Flat',
      'Weight=0.6 grams (infobox, wikitext pela API do MediaWiki, 06-10-2026); plástico, sem borracha'
    )
  ),
  geometria: 'bo-f',
  forma: 'flat',
  // a_face: a face plana é o disco de r 1,70 mm em y 0,01 (de revolução, 24 vértices); o chanfro sobe 0,3 mm até r 2,00
  raio: mm(1.70, fonte('dump-3ds', 'BO_F', 'a_face: disco plano de r 1,70 em y 0,01; o chanfro de 45° sobe até r 2,00 em y 0,31')),
  atrito: faixa(0.10, 0.45, fonte('literatura', 'POM × PA; ABS × aço')),
  raioGiro: faixaMm(0.02, 0.5, fonte('design', 'arcade: a ponta gasta menos giro', 'estimativa real: 0.1–0.5 mm')),
});
