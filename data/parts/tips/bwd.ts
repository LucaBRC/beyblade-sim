// claude---(leva-thingiverse)
import { faixa, faixaMm, fonte, g, tip } from '../../../src/content/autoria.ts';

export default tip({
  id: 'bwd',
  nome: 'Performance Tip BWD (Big Wide Defense)',
  massa: g(
    1.0,
    fonte(
      'fandom', 'https://beyblade.fandom.com/wiki/Performance_Tip_-_Big_Wide_Defense',
      'Weight=1.0g (wikitext pela API do MediaWiki, 06-10-2026); Shogun Steel, vem no Berserker Behemoth SR200BWD'
    )
  ),
  geometria: 'bo-bwd',
  forma: 'bola',
  // luanste (BWD.stl): a malha é uma ponta de bola com o ápice em y = 0 (101 vértices em r = 0), mais afiada que a WD. Raio de curvatura: esfera pelo ápice e
  // por
  // cada vértice do fundo (y de 0,3 a 3 mm, 584 vértices): quantis 10% = 5,69, 50% = 7,40, 90% = 8,61 mm (a WD do dump: 6,45 a 10,8)
  raio: faixaMm(
    5.7, 8.6,
    fonte(
      'stl', 'luanste BWD.stl (Thingiverse 7138790)',
      'esfera pelo ápice e pelos vértices do fundo: quantis 10% a 90% = 5,69 a 8,61 mm; a Fandom dá Tip Angle 30° (sem larguras publicadas)'
    )
  ),
  atrito: faixa(0.10, 0.45, fonte('literatura', 'POM × PA; ABS × aço')),
  raioGiro: faixaMm(0.02, 1.0, fonte('design', 'arcade: a ponta gasta menos giro', 'estimativa real: 0.2–1.0 mm')),
});
