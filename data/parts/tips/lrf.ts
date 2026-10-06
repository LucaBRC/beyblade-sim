// claude---(leva-thingiverse)
import { faixa, faixaMm, fonte, g, tip } from '../../../src/content/autoria.ts';

export default tip({
  id: 'lrf',
  nome: 'Performance Tip LRF (Left Rubber Flat)',
  massa: g(
    0.8,
    fonte(
      'fandom', 'https://beyblade.fandom.com/wiki/Performance_Tip_-_Left_Rubber_Flat',
      'Weight=0.8 grams (wikitext pela API do MediaWiki, 06-10-2026); Metal Masters, giro à ESQUERDA, vem no Ultimate Meteo L-Drago Absorb DF105LRF'
    )
  ),
  geometria: 'bo-lrf',
  forma: 'borracha',
  // luanste: corpo R2F__LRF_Tip_Hasbro.stl (o mesmo da R2F) + LRF_Rubber.stl, no mesmo quadro (a borracha sobe 2,8 mm acima do corpo): a malha é a ponta
  // inteira,
  // plástico + borracha (bo-lrf-corpo--plastico.stl e bo-lrf-borracha--borracha.stl). A borracha faz a estrela de 6 curvas para a esquerda (Fandom). O `raio` é
  // o
  // fim da face plana de borracha: suporte por azimute a y < 0,05 mm, 36 setores: 2,01 a 2,62 mm (média 2,29); a R2F do dump: 2,66 (2,41 a 2,78)
  raio: faixaMm(
    2.01, 2.62,
    fonte(
      'stl', 'luanste LRF_Rubber.stl + R2F__LRF_Tip_Hasbro.stl (Thingiverse 7138790)',
      'a_face da borracha: média 2,29 mm por azimute; a estrela de 6 curvas não entra: disco'
    )
  ),
  atrito: faixa(0.6, 1.0, fonte('estimativa', 'borracha × plástico', 'a mesma faixa da RF e da R2F (borracha)')),
  raioGiro: faixaMm(0.02, 0.5, fonte('design', 'arcade: a ponta gasta menos giro', 'estimativa real: 0.1–0.5 mm')),
});
