// claude---(integra-assets)
import { faixa, faixaMm, fonte, g, tip } from '../../../src/content/autoria.ts';
export default tip({
  id: 'rsf',
  nome: 'Performance Tip RSF (Rubber Semi-Flat), forma do STL do dono',
  massa: g(0.8, fonte('fandom', 'https://beyblade.fandom.com/wiki/Performance_Tip_-_Rubber_Semi-Flat', 'Weight=0.8 grams (WBO 0,7 g)')),
  geometria: 'bo-rsf',
  forma: 'borracha',
  // decisão do dono (04-10-2026): a forma de ponta do STL (acervo/modelagem/fisica/blitz-striker-100rsf/bo-rsf--borracha.stl, a BO_SF do dump, 9,0 mm)
  // com o material de borracha, em vez da BO_RSF do dump (disco de r 1,225 e 11,02 mm de altura). aproximação: disco de contato r 1,026 mm no STL contra
  // 1,225 no dump (0,2 mm, a faixa abaixo) e o bey montado 2,0 mm mais baixo que com a RSF do dump: o hR e a altura total medidos já contam a ponta de 9,0 mm.
  // A borracha é o que muda o comportamento, por isso o material é borracha e não plástico
  raio: faixaMm(
    1.026, 1.225,
    fonte(
      'stl', 'STL do dono (acervo/modelagem/fisica/blitz-striker-100rsf/bo-rsf--borracha.stl) e BO_RSF do dump',
      'disco plano r 1,026 mm (vértices com y ≤ 1,0 mm); BO_RSF r 1,225 mm'
    )
  ),
  atrito: faixa(0.6, 1.0, fonte('estimativa', 'borracha × plástico', 'a mesma faixa da RF (borracha)')),
  raioGiro: faixaMm(0.02, 0.5, fonte('design', 'arcade: a ponta gasta menos giro', 'estimativa real: 0.1–0.5 mm')),
});
