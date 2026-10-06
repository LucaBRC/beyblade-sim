// claude---(leva-thingiverse)
import { faixa, faixaMm, fonte, g, tip } from '../../../src/content/autoria.ts';

export default tip({
  id: 'bsf',
  nome: 'Performance Tip BSF (Blade Semi-Flat)',
  massa: g(
    1.2,
    fonte(
      'fandom', 'https://beyblade.fandom.com/wiki/Performance_Tip_-_Blade_Semi-Flat',
      'Weight=1.2 grams (wikitext pela API do MediaWiki, 06-10-2026); Shogun Steel (Synchrome System), peça de Zero-G'
    )
  ),
  geometria: 'bo-bsf',
  forma: 'flat',
  // luanste (Thingiverse 7138790, BSF.stl; acervo/modelagem/fisica/thingiverse/bo-bsf--plastico.stl): a face plana mede 1,23 a 1,29 mm de raio
  // (suporte máximo por azimute, 36 setores, vértices a y < 0,1 mm; média 1,26). As 8 lâminas da base (voltadas para a esquerda) só desenham a peça
  raio: faixaMm(
    1.23, 1.29,
    fonte(
      'stl', 'luanste BSF.stl (Thingiverse 7138790)', 'a_face: suporte por azimute a y < 0,1 mm, média 1,26; semi-flat: mais estreita que a WSF (2,03–2,07)'
    )
  ),
  atrito: faixa(0.10, 0.45, fonte('literatura', 'POM × PA; ABS × aço')),
  raioGiro: faixaMm(0.02, 0.5, fonte('design', 'arcade: a ponta gasta menos giro', 'estimativa real: 0.1–0.5 mm')),
});
