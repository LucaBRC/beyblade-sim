// claude---(integra-assets)
import { faixa, faixaMm, fonte, g, tip } from '../../../src/content/autoria.ts';
export default tip({
  id: 'rf-v2',
  nome: 'Performance Tip RF (Rubber Flat), do STL do dono',
  massa: g(
    0.8,
    fonte(
      'fandom', 'https://beyblade.fandom.com/wiki/Performance_Tip_-_Rubber_Flat',
      'Weight=0.8 grams (wikitext pela API, 04-10-2026); sem divisão plástico/borracha na fonte'
    )
  ),
  geometria: 'bo-rf-v2',
  forma: 'borracha',
  // a base é de borracha até 2,95 mm (a malha é a ponta inteira, plástico + borracha). Face plana de r 2,13 mm (medida a 0,02 mm do fundo) e cilindro
  // de r 2,66 mm com filete de 0,2 mm (STL do dono: ficha.json); o `raio` da borracha é o fim da face plana, como a RF da v1 (1,73–2,05, malhas do Thingiverse)
  raio: faixaMm(
    2.13, 2.66,
    fonte(
      'stl', 'STL do dono (acervo/modelagem/fisica/storm-pegasus-105rf-v2/bo-rf-v2--plastico-e-borracha.stl)',
      'face plana r 2,13 mm; cilindro r 2,66 mm; a Fandom dá Tip Width 5,55 mm (r 2,78)'
    )
  ),
  atrito: faixa(0.6, 1.0, fonte('estimativa', 'borracha × plástico', 'a mesma faixa da RF (borracha)')),
  raioGiro: faixaMm(0.02, 0.5, fonte('design', 'arcade: a ponta gasta menos giro', 'estimativa real: 0.1–0.5 mm')),
});
