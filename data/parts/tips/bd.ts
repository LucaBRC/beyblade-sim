// claude---(integra-assets)
import { faixa, faixaMm, fonte, g, mm, tip } from '../../../src/content/autoria.ts';
export default tip({
  id: 'bd',
  nome: '4D Bottom B:D (Bearing Drive)',
  massa: g(3.5, fonte('fandom', 'https://beyblade.fandom.com/wiki/Performance_Tip_-_Bearing_Drive', 'Weight=3.5 grams (a conta 1 + 3,0 + 42,8 + 3,5 = 50,3 g; o dados.json do lote 3 dizia 3,45); a malha é a ponta completa do STL do dono (corpo, ponta e rolamento de aço), 20,02 mm')),
  geometria: 'bo-bd',
  // B:D, fundo 4D: ponta e track numa peça só. Fandom (Performance Tip - Bearing Drive): a ponta é "similar in shape to ... Wide Defense" e gira em
  // esferas de aço ("the base makes contact with the stadium floor and stops, while the ball bearings reduce friction" quando inclina). O contato é a
  // bola rasa de apice agudo do STL do dono (bo-bd-ponta--plastico.stl): raio de curvatura pelo ápice e por três anéis do perfil (r 1,77 a y 0,5; 3,45 a
  // y 1; 6,77 a y 2): 3,4; 6,5; 12,5 mm. O rolamento não é modelado (ponta solta retirada em 06-10-2026, claude---(tirar-ponta-solta))
  forma: 'bola',
  raio: faixaMm(
    3.4, 12.5,
    fonte(
      'stl', 'STL do dono (acervo/modelagem/fisica/phantom-orion-b-d/bo-bd-ponta--plastico.stl)',
      'esfera pelo ápice e por três anéis do perfil (r 1,77 a y 0,5; 3,45 a y 1; 6,77 a y 2 mm): 3,4; 6,5; 12,5'
    )
  ),
  atrito: faixa(0.10, 0.45, fonte('literatura', 'POM × PA; ABS × aço')),
  raioGiro: faixaMm(0.02, 1.0, fonte('design', 'arcade: a ponta gasta menos giro', 'estimativa real: 0.2–1.0 mm')),
  // claude---(tirar-ponta-solta) bônus de E do v3 da antiga ponta solta; não é física (μi de antes: 0.055, fora do sim)
  estabilidadeLivre: faixa(
    0.60 / (1 + (0.055 / 0.08) ** 2), 0.60 / (1 + (0.055 / 0.08) ** 2),
    fonte(
      'design', 'atributos v3: bônus de estabilidade da antiga ponta solta',
      'não é física; a mesma expressão de antes, 0,60/(1+(μi/0,08)²), para o Arcade não mudar'
    )
  ),
  fundo4d: {
    contornoAcimaDe: mm(
      3.5,
      fonte(
        'stl', 'bo-bd-corpo--plastico.stl',
        'o corpo largo (r até 10 mm) começa em y 3,535 na montagem; abaixo é a ponta (r até 8,1 mm), que toca pelo modelo de src/sim/tips/'
      )
    ),
  },
});
