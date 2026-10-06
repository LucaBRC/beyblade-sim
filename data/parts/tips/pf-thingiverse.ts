// claude---(leva-thingiverse) alternativa à PF do Evolution 3DS (trilha leva-evolution-ds), se ela entrar: a malha do luanste
import { faixa, faixaMm, fonte, g, tip } from '../../../src/content/autoria.ts';

export default tip({
  id: 'pf-thingiverse',
  nome: 'Performance Tip PF (Point Flat), do Thingiverse',
  // aproximação: a peça foi cancelada (Guardian Garudas SD160PF) e a Fandom não publica o peso. Massa pelo volume da malha (612 mm³) × 1,05 g/cm³ (ABS) = 0,64
  // g;
  // as pontas da mesma família (Flat Spike e Flat Ball) têm 0,6 g na Fandom, então o valor é plausível
  massa: g(
    0.64,
    fonte(
      'stl', 'volume da malha 612 mm³ × 1,05 g/cm³ (ABS)',
      'aproximação: sem peso publicado (peça cancelada); as pontas FS e FB da mesma família têm 0,6 g na Fandom'
    )
  ),
  geometria: 'bo-pf-thingiverse',
  // Fandom: "a pointed spike that protrudes slightly from its flat shape", como a FS. Afiada, como a FS do dono: de pé o bey gira no ápice; o anel plano (r
  // ~2,8 mm, a ~0,8 mm
  // acima do ápice) só toca com o bey inclinado e o sim não tem forma combinada. luanste (PF.stl): esfera pelo ápice e pelos vértices do fundo (y de 0,05 a 0,6
  // mm, 3600
  // vértices): quantis 10% = 0,25, 50% = 0,35, 90% = 0,45 mm
  forma: 'afiada',
  raio: faixaMm(
    0.25, 0.45,
    fonte(
      'stl', 'luanste PF.stl (Thingiverse 7138790)',
      'esfera pelo ápice e pelos vértices do fundo: quantis 10% a 90% = 0,25 a 0,45 mm (a FS do dump: 0,5 a 1,0, pela malha que não resolve a ponta)'
    )
  ),
  atrito: faixa(0.10, 0.45, fonte('literatura', 'POM × PA; ABS × aço')),
  raioGiro: faixaMm(0.01, 0.3, fonte('design', 'arcade: a ponta gasta menos giro', 'estimativa real: 0.05–0.3 mm')),
});
