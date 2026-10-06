// claude---(integra-modelos) Sol Blaze V145AS (malha feita no Blender, acervo/modelagem/fisica/sol-blaze/bo-as.stl).
// Around Sharp: ponta afiada fixa com um anel em tigela que gira solto em volta (Fandom). O sim não tem contato de anel
// solto (o `solta` da ES deixa a ponta inteira girar, que é a peça errada): fica como ponta afiada comum; a massa, a forma
// e a inércia do anel entram pela geometria 'bo-as' (ponta + anel).
import { faixa, faixaMm, fonte, g, tip } from '../../../src/content/autoria.ts';

export default tip({
  id: 'as',
  nome: 'Performance Tip AS (Around Sharp)',
  massa: g(
    0.8,
    fonte(
      'fandom', 'Performance Tip - Around Sharp: https://beyblade.fandom.com/wiki/Performance_Tip_-_Around_Sharp',
      'wikitext pela API do MediaWiki (03-10-2026); a Beywiki não tem a página'
    )
  ),
  geometria: 'bo-as',
  forma: 'afiada',
  raio: faixaMm(0.5, 1.5, fonte('stl', 'modelagem Blender (03-10-2026): bo-as.stl',
    'esfera pelo ápice e pelo anel de vértices: 0,5 mm (r 0,30 a y 0,1), 1,4 (r 0,72 a y 0,2), 1,56 (r 0,92 a y 0,3); o voxel de 0,06 mm não resolve a ponta')),
  atrito: faixa(0.10, 0.45, fonte('literatura', 'POM × PA; ABS × aço')),
  raioGiro: faixaMm(0.01, 0.3, fonte('design', 'arcade: a ponta gasta menos giro', 'estimativa real: 0.05–0.3 mm')),
});
