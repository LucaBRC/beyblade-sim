// claude---(assets-l1a)
import { faixa, faixaMm, fonte, g, tip } from '../../../src/content/autoria.ts';
export default tip({
  id: 'ewd',
  nome: 'Performance Tip EWD (Eternal Wide Defense)',
  massa: g(1.2, fonte('fandom', 'Performance Tip - Eternal Wide Defense: https://beyblade.fandom.com/wiki/Performance_Tip_-_Eternal_Wide_Defense', 'WBO também dá 1,2 g (Killer_Beafowl_UW145EWD)')),
  geometria: 'bo-ewd',
  forma: 'bola',
  // Fandom: "a bearing-implemented version of Wide Defense (WD)... similar wide shape, but the pointy tip is replaced by a free-spinning sharp piece".
  // O contato é o da bola larga (como a WD); a parte solta entra só como teto do giro perdido (solta). Raio de curvatura do STL do dono
  // (bo-ewd--plastico.stl, fundo em 0): ápice (0) + anel de r 4,25 e y 0,985: 9,66 mm; ápice + anel r 2,75, y 0,55: 7,1; ápice + borda r 7,25, y 2,10: 13,6
  raio: faixaMm(7.1, 13.6, fonte('stl', 'STL do dono (acervo/modelagem/fisica/evil-befall-uw145ewd/bo-ewd--plastico.stl)', 'esfera pelo ápice e por três anéis do perfil (r 2,75; 4,25; 7,25 mm): 7,1; 9,7; 13,6')),
  atrito: faixa(0.10, 0.45, fonte('literatura', 'POM × PA; ABS × aço')),
  raioGiro: faixaMm(0.02, 1.0, fonte('design', 'arcade: a ponta gasta menos giro', 'estimativa real: 0.2–1.0 mm')),
  solta: true,
  // o espigão gira num rolamento (Fandom); o furo do assento no STL tem r 1,97 mm. Sem número publicado: a Beywiki só diz que o atrito
  // da peça "parece ser um problema", então a faixa é larga, de rolamento limpo (~0,01) a sujo (~0,1)
  atritoInterno: faixa(0.01, 0.10, fonte('estimativa', 'rolamento de esferas pequeno de plástico (Fandom: Performance Tip - Eternal Wide Defense)', 'sem medida; o ES sem rolamento usa 0,05–0,30')),
  raioInterno: faixaMm(1.0, 2.0, fonte('stl', 'bo-ewd--plastico.stl', 'furo do assento do espigão r 1,97 mm no STL; o raio de atrito do rolamento fica entre 1 e 2 mm')),
});
