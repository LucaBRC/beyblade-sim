// claude---(leva-dump-combos)
import { faixa, faixaMm, fonte, g, tip } from '../../../src/content/autoria.ts';

export default tip({
  id: 'cf',
  nome: 'Performance Tip CF (Circle Flat)',
  massa: g(
    2.5,
    fonte(
      'fandom', 'Performance Tip - Circle Flat: https://beyblade.fandom.com/wiki/Performance_Tip_-_Circle_Flat',
      'Beywiki também dá 2,5 g (Samurai_Ifraid_W145CF), largura total 33,80 mm e altura 8,86 mm; a malha BO_CF do dump tem 34,0 × 9,0 mm'
    )
  ),
  geometria: 'bo-cf',
  forma: 'flat',
  // Fandom: "The size of the flat tip is the same as Wide Flat (WF)". Na BO_CF o disco plano do centro vai até r 2,17 mm (y ≤ 0,06); a WF tem 2,25 a 2,54.
  // aproximação: o anel de 34 mm em volta (que "agarra" a parede dos estádios Zero-G) não tem contorno de colisão no jogo (a ponta toca pelo
  // modelo de src/sim/tips/); o sim vê a flat do centro, e a massa e a inércia da peça (anel incluso) vêm da malha
  raio: faixaMm(2.17, 2.54, fonte('dump-3ds', 'BO_CF', 'raio a y ≤ 0,06 mm: 2,17 mm; a WF (mesma flat, segundo a Fandom) vai a 2,25–2,54')),
  atrito: faixa(0.10, 0.45, fonte('literatura', 'POM × PA; ABS × aço')),
  raioGiro: faixaMm(0.02, 0.5, fonte('design', 'arcade: a ponta gasta menos giro', 'estimativa real: 0.1–0.5 mm')),
});
