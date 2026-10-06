// claude---(integra-assets)
import { faixa, faixaMm, fonte, g, tip } from '../../../src/content/autoria.ts';
export default tip({
  id: 'rdf',
  nome: 'Performance Tip RDF (Rubber Defense Flat)',
  massa: g(
    1.1,
    fonte(
      'fandom', 'https://beyblade.fandom.com/wiki/Death_Quetzalcoatl_125RDF',
      'aproximação: 0,97 g de plástico + 0,13 g de borracha, divididos pelo volume (a ficha); a malha é a ponta inteira (plástico + borracha) do STL do dono'
    )
  ),
  geometria: 'bo-rdf',
  forma: 'borracha',
  // Beywiki/ficha: saliência central plana de borracha (r 1,2 mm, a que toca em pé) e disco de borracha de r 4,68 mm rente ao encaixe (toca com o bey
  // inclinado).
  // O `raio` da borracha é o fim da face plana, como a RF: 1,2 mm na saliência, 1,69 a 1,5 mm de altura (STL do dono, bo-rdf--plastico-e-borracha.stl)
  raio: faixaMm(
    1.2, 1.69,
    fonte(
      'stl', 'STL do dono (acervo/modelagem/fisica/death-quetzalcoatl-125rdf/bo-rdf--plastico-e-borracha.stl)',
      'saliência plana r 1,2 mm; a 1,5 mm de altura r 1,69; Beywiki: Tip Width 14,81 e Full Height 10,20 (malha 10,40)'
    )
  ),
  atrito: faixa(0.6, 1.0, fonte('estimativa', 'borracha × plástico', 'a mesma faixa da RF (borracha)')),
  raioGiro: faixaMm(0.02, 0.5, fonte('design', 'arcade: a ponta gasta menos giro', 'estimativa real: 0.1–0.5 mm')),
});
