// claude---(leva-evolution-ds)
import { faixa, faixaMm, fonte, g, tip } from '../../../src/content/autoria.ts';

export default tip({
  id: 'pf',
  nome: 'Performance Tip PF (Point Flat; Synchrome, cancelada)',
  massa: g(0.64, fonte('medicao', 'volume da malha (pipeline:geometria) × plástico 1,1 g/cm³ (PC/ABS 1,05–1,2)',
    'aproximação: a Fandom (Performance_Tip_-_PF) não publica o peso (peça cancelada, Guardian Garudas SD160PF); 0,585 cm³ × 1,1 = 0,64 g. A malha é a PF do Evolution (3DS), em mm')),
  geometria: 'bo-pf',
  // Afiada, como a FS e a FB (a Fandom: "a pointed spike that protrudes slightly from its flat shape, a similar concept to the FS and FB Tips"):
  // na malha o ápice (r 0,22 mm em y 0) sai de um ombro de r 2,7 mm em y 0,75. O sim não tem forma combinada: o ombro plano fica de fora.
  forma: 'afiada',
  raio: faixaMm(
    0.5, 1.0,
    fonte(
      'estimativa', 'malha PF do Evolution: ápice r 0,22 mm, ombro r 2,71 mm em y 0,75 (como na FS e na ES)', 'a malha não resolve a ponta; a mesma faixa da ES'
    )
  ),
  atrito: faixa(0.10, 0.45, fonte('literatura', 'POM × PA; ABS × aço')),
  raioGiro: faixaMm(0.01, 0.3, fonte('design', 'arcade: a ponta gasta menos giro', 'estimativa real: 0.05–0.3 mm')),
});
