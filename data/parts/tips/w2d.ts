// claude---(assets-l1a)
import { faixa, faixaMm, fonte, g, tip } from '../../../src/content/autoria.ts';
export default tip({
  id: 'w2d',
  nome: 'Performance Tip W2D (Wave Wide Defense)',
  massa: g(
    0.8,
    fonte(
      'fandom', 'Performance Tip - Wave Wide Defense: https://beyblade.fandom.com/wiki/Performance_Tip_-_Wave_Wide_Defense',
      'Weight=0.8 grams (wikitext pela API, 04-10-2026)'
    )
  ),
  geometria: 'bo-w2d',
  forma: 'bola',
  // Fandom: "an upgrade of Wide Defense (WD)... a flat surface, with a spike in the center". Como a WD, o contato é a bola larga; o espigão do
  // centro (1,1 mm) fica de fora do modelo. Raio de curvatura do STL do dono (bo-w2d--plastico.stl, fundo em 0): ápice (0) + anel r 3,5 e
  // y 1,12: 6,0 mm; ápice + r 5,25, y 1,8: 7,9; ápice + borda r 7,0, y 2,07: 12,9
  raio: faixaMm(
    6.0, 12.9,
    fonte(
      'stl', 'STL do dono (acervo/modelagem/fisica/fang-leone-130w2d/bo-w2d--plastico.stl)',
      'esfera pelo ápice e por três anéis do perfil (r 3,5; 5,25; 7,0 mm): 6,0; 7,9; 12,9'
    )
  ),
  atrito: faixa(0.10, 0.45, fonte('literatura', 'POM × PA; ABS × aço')),
  raioGiro: faixaMm(0.02, 1.0, fonte('design', 'arcade: a ponta gasta menos giro', 'estimativa real: 0.2–1.0 mm')),
});
