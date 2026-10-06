// claude---(metal-pecas)
import { faixa, faixaMm, fonte, g, tip } from '../../../src/content/autoria.ts';

export default tip({
  id: 'bs',
  nome: 'Performance Tip BS (Bottom Spike / Ball Sharp)',
  massa: g(
    0.6,
    fonte(
      'fandom', 'Performance Tip - Bottom Spike: https://beyblade.fandom.com/wiki/Performance_Tip_-_Bottom_Spike',
      'Weight=0.6 grams (wikitext pela API, 06-10-2026); Beywiki (Earth_Virgo_GB145BS) também dá 0,6 g. Amarela (foto Fandom BottomBallSharp.jpg)'
    )
  ),
  // aproximação: malha de revolução feita por medidas (pipeline/revolucao/gerar_metal_pecas.py), sem malha no dump nem no Thingiverse: ponta de
  // esfera r 0,75 mm + cone de 35° até r 2,82 (Beywiki, Earth_Virgo_GB145BS: Full Width 15,71, Tip Width 5,64, Full Height 8,78, Sharp Tip
  // Angle 35°), flange e copa de plástico com o volume que 0,6 g pede (ABS 1,07 g/cm³). O sim só enxerga forma, raio e massa da ponta
  geometria: 'bo-bs',
  forma: 'afiada',
  raio: faixaMm(
    0.5, 1.0,
    fonte('estimativa', 'a mesma faixa da S e da ES (Beywiki: "quite similar to Spike")', 'a malha usa r 0,75 mm; a Beywiki não dá o raio da esfera da ponta')
  ),
  atrito: faixa(0.10, 0.45, fonte('literatura', 'POM × PA; ABS × aço')),
  raioGiro: faixaMm(0.01, 0.3, fonte('design', 'arcade: a ponta gasta menos giro', 'estimativa real: 0.05–0.3 mm')),
});
