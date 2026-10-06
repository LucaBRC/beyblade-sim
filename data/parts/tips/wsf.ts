// claude---(leva-thingiverse)
import { faixa, faixaMm, fonte, g, tip } from '../../../src/content/autoria.ts';

export default tip({
  id: 'wsf',
  nome: 'Performance Tip WSF (Wide Semi-Flat)',
  massa: g(
    0.7,
    fonte(
      'fandom', 'https://beyblade.fandom.com/wiki/Performance_Tip_-_Wide_Semi-Flat',
      'Weight=0.7 grams (wikitext pela API do MediaWiki, 06-10-2026); Shogun Steel, vem no Archer Gargole SA165WSF'
    )
  ),
  geometria: 'bo-wsf',
  forma: 'flat',
  // luanste (WSF.stl): face plana de r 2,03 a 2,07 mm (suporte por azimute, 36 setores, vértices a y < 0,1 mm; média 2,05); a Fandom: "a slightly wider flat
  // section" que a SF.
  // Os dois pares de espinhos ao lado do corpo só desenham a peça
  raio: faixaMm(2.03, 2.07, fonte('stl', 'luanste WSF.stl (Thingiverse 7138790)', 'a_face: suporte por azimute a y < 0,1 mm, média 2,05; a WF do dump: 2,25')),
  atrito: faixa(0.10, 0.45, fonte('literatura', 'POM × PA; ABS × aço')),
  raioGiro: faixaMm(0.02, 0.5, fonte('design', 'arcade: a ponta gasta menos giro', 'estimativa real: 0.1–0.5 mm')),
});
