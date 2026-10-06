// claude---(leva-thingiverse)
import { faixa, faixaMm, fonte, g, tip } from '../../../src/content/autoria.ts';

export default tip({
  id: 'sb',
  nome: 'Performance Tip SB (Sharp Ball)',
  massa: g(
    0.6,
    fonte(
      'fandom', 'https://beyblade.fandom.com/wiki/Performance_Tip_-_Spike_Ball',
      'Weight=0.6 grams (wikitext pela API do MediaWiki, 06-10-2026); Shogun Steel, vem no Guardian Leviathan 160SB'
    )
  ),
  geometria: 'bo-sb',
  // Fandom: "essentially cone-shaped, with a very subtle rounded tip". Afiada, como a SWD: o contato de pé é o ápice arredondado. luanste (SB.stl): esfera pelo
  // ápice e pelos
  // vértices do fundo (y de 0,3 a 2,5 mm, 7200 vértices): quantis 10% = 2,35, 50% = 2,51, 90% = 3,11 mm; a 0,08 mm do fundo o suporte é r 0,61 (esfera de 2,4
  // mm)
  forma: 'afiada',
  raio: faixaMm(
    2.35, 3.11,
    fonte(
      'stl', 'luanste SB.stl (Thingiverse 7138790)', 'esfera pelo ápice e pelos vértices do fundo: quantis 10% a 90% = 2,35 a 3,11 mm; a SWD do dono: 1,9 a 2,7'
    )
  ),
  atrito: faixa(0.10, 0.45, fonte('literatura', 'POM × PA; ABS × aço')),
  raioGiro: faixaMm(0.01, 0.3, fonte('design', 'arcade: a ponta gasta menos giro', 'estimativa real: 0.05–0.3 mm')),
});
