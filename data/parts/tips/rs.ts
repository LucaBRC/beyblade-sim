// claude---(assets-l1a)
import { faixa, faixaMm, fonte, g, tip } from '../../../src/content/autoria.ts';
export default tip({
  id: 'rs',
  nome: 'Performance Tip RS (Rubber Spike)',
  massa: g(
    0.8,
    fonte(
      'fandom', 'Performance Tip - Rubber Spike (RS, Rubber Sharp): https://beyblade.fandom.com/wiki/Performance_Tip_-_Rubber_Sharp',
      'WBO também dá 0,8 g (Grand_Ketos_T125/WD145RS)'
    )
  ),
  geometria: 'bo-rs',
  forma: 'afiada',
  // Fandom: "a sharp tip made of rubber"; a borracha é o corpo cônico de 56 triângulos (r 2,02, 3,6 mm de altura) no fundo da ponta.
  // Raio de curvatura do ápice no STL do dono (bo-rs--borracha.stl, fundo em 0): r 0,56 em y 0,11 (1,43 mm), r 1,03 em y 0,43 (1,23), r 1,34 em y 0,90 (1,0)
  raio: faixaMm(
    1.0, 1.43,
    fonte(
      'stl', 'STL do dono (acervo/modelagem/fisica/grand-cetus-wd145rs/bo-rs--borracha.stl)',
      'esfera pelo ápice e por três anéis do cone de borracha: 1,43; 1,23; 1,0 mm'
    )
  ),
  atrito: faixa(0.6, 1.0, fonte('estimativa', 'borracha × plástico', 'a mesma faixa da RF (borracha)')),
  raioGiro: faixaMm(0.02, 0.5, fonte('design', 'arcade: a ponta gasta menos giro', 'estimativa real: 0.1–0.5 mm (a borracha amassa mais que o plástico)')),
});
