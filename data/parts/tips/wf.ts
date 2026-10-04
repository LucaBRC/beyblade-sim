// claude---(integra-assets)
import { faixa, faixaMm, fonte, g, tip } from '../../../src/content/autoria.ts';
export default tip({
  id: 'wf',
  nome: 'Performance Tip WF (Wide Flat)',
  massa: g(0.6, fonte('fandom', 'https://beyblade.fandom.com/wiki/Wing_Pegasus_90WF', 'massa da ficha; a malha é a BO_WF do dump')),
  geometria: 'bo-wf',
  forma: 'flat',
  raio: faixaMm(2.25, 2.54, fonte('dump-3ds', 'BO_WF', 'raio a y ≤ 0,05 mm: 2,25 mm; leve abaulado até 2,54 mm a 0,6–1,5 mm de altura')),
  atrito: faixa(0.10, 0.45, fonte('literatura', 'POM × PA; ABS × aço')),
  raioGiro: faixaMm(0.02, 0.5, fonte('design', 'arcade: a ponta gasta menos giro', 'estimativa real: 0.1–0.5 mm')),
});
