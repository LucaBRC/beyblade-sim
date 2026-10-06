// claude---(integra-assets)
import { faixa, faixaMm, fonte, g, tip } from '../../../src/content/autoria.ts';
export default tip({
  id: 'xf',
  nome: 'Performance Tip XF (Extreme Flat)',
  massa: g(
    0.68,
    fonte('fandom', 'https://beyblade.fandom.com/wiki/Omega_Dragonis_85XF', 'massa da ficha (WBO); a malha é o STL do dono, o mesmo corpo do Mercury Anubis')
  ),
  geometria: 'bo-xf',
  forma: 'flat',
  raio: faixaMm(
    2.87, 2.96,
    fonte(
      'stl', 'STL do dono (acervo/modelagem/fisica/omega-dragonis-85xf/bo-xf--plastico.stl)',
      'raio a y ≤ 0,15 mm: 2,87 a 2,90 mm; a Beywiki dá Tip Width 5,91 mm (r 2,96)'
    )
  ),
  atrito: faixa(0.10, 0.45, fonte('literatura', 'POM × PA; ABS × aço')),
  raioGiro: faixaMm(0.02, 0.5, fonte('design', 'arcade: a ponta gasta menos giro', 'estimativa real: 0.1–0.5 mm')),
});
