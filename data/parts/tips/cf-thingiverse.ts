// claude---(leva-thingiverse) alternativa à CF do dump (BO_CF, trilha leva-dump-combos): a malha do luanste, de outro autor e outra escala
import { faixa, faixaMm, fonte, g, tip } from '../../../src/content/autoria.ts';

export default tip({
  id: 'cf-thingiverse',
  nome: 'Performance Tip CF (Circle Flat), do Thingiverse',
  massa: g(
    2.5,
    fonte(
      'fandom', 'https://beyblade.fandom.com/wiki/Performance_Tip_-_Circle_Flat',
      'Weight=2.5 grams (wikitext pela API do MediaWiki, 06-10-2026); Shogun Steel, vem no Samurai Ifrit W145CF'
    )
  ),
  geometria: 'bo-cf-thingiverse',
  forma: 'flat',
  // luanste (CF.stl): face plana de r 2,17 a 2,20 mm (vértices a y < 0,1 mm; só 16 de 36 setores têm vértice: a face tem furos). A Fandom: "the size of the
  // flat
  // tip is the same as WF" (a WF do dump: 2,25). O anel grande (r 16,9 mm) e os 6 desenhos circulares só desenham a peça e pegam a parede do estádio
  raio: faixaMm(2.17, 2.20, fonte('stl', 'luanste CF.stl (Thingiverse 7138790)', 'a_face: 2,17 a 2,20 mm; anel externo r 16,90 mm')),
  atrito: faixa(0.10, 0.45, fonte('literatura', 'POM × PA; ABS × aço')),
  raioGiro: faixaMm(0.02, 0.5, fonte('design', 'arcade: a ponta gasta menos giro', 'estimativa real: 0.1–0.5 mm')),
});
