// claude---(integra-assets)
import { faixa, faixaMm, fonte, g, tip } from '../../../src/content/autoria.ts';
export default tip({
  id: 'swd',
  nome: 'Performance Tip SWD (Sharp Wide Defense)',
  massa: g(0.8, fonte('fandom', 'https://beyblade.fandom.com/wiki/Performance_Tip_-_Sharp_Wide_Defense', 'Weight=0.8 grams')),
  geometria: 'bo-swd',
  // Fandom: um disco largo (r 8,3 mm, como a WD) com uma ponta Sharp curta no meio. O contato de pé é o ápice dessa ponta: raio de curvatura do STL do dono
  // (bo-swd--plastico.stl, fundo em 0) pelo ápice e por quatro anéis do perfil (r 0,73 a y 0,1; 1,02 a 0,3; 2,0 a 1,0; 2,57 a 2,0): 2,7; 1,9; 2,5; 2,65 mm
  forma: 'afiada',
  raio: faixaMm(
    1.9, 2.7,
    fonte(
      'stl', 'STL do dono (acervo/modelagem/fisica/fusion-hades-ad145swd/bo-swd--plastico.stl)',
      'esfera pelo ápice e por quatro anéis do perfil: 2,7; 1,9; 2,5; 2,65 mm'
    )
  ),
  atrito: faixa(0.10, 0.45, fonte('literatura', 'POM × PA; ABS × aço')),
  raioGiro: faixaMm(0.01, 0.3, fonte('design', 'arcade: a ponta gasta menos giro', 'estimativa real: 0.05–0.3 mm')),
});
