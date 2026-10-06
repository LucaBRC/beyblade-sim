// claude---(leva-dump-soltas)
import { faixa, faixaMm, fonte, g, tip } from '../../../src/content/autoria.ts';

export default tip({
  id: 'fb',
  nome: 'Performance Tip FB (Flat Ball)',
  massa: g(
    0.6,
    fonte(
      'fandom', 'Performance Tip - Flat Ball: https://beyblade.fandom.com/wiki/Performance_Tip_-_Flat_Ball',
      'Weight=0.6 grams (infobox, wikitext pela API do MediaWiki, 06-10-2026); plástico verde-limão translúcido'
    )
  ),
  geometria: 'bo-fb',
  // Bola, não plana: a Fandom diz que é a Flat com um furo e uma bola que sai um pouco do furo. No dump o ápice da bola (r 0, y 0,018) fica 0,32 mm abaixo do
  // anel plano (r 1,77 a 2,43, y 0,338), que só toca com o bey inclinado ≥ 10° (atan(0,32/1,77)). Como na FS, a fase plana fica de fora
  forma: 'bola',
  raio: faixaMm(
    1.8, 2.1,
    fonte(
      'dump-3ds', 'BO_FB',
      'esfera pelo ápice (r 0, y 0,018) e pelo anel da bola (r 0,75, y 0,168): (0,75² + 0,15²) / (2 × 0,15) = 1,95 mm; a malha só dá esses dois pontos'
    )
  ),
  atrito: faixa(0.10, 0.45, fonte('literatura', 'POM × PA; ABS × aço')),
  raioGiro: faixaMm(0.02, 0.5, fonte('design', 'arcade: a ponta gasta menos giro', 'estimativa real: 0.1–0.5 mm')),
});
