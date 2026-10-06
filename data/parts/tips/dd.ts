// claude---(integra-assets)
import { faixa, faixaMm, fonte, g, mm, tip } from '../../../src/content/autoria.ts';
export default tip({
  id: 'dd',
  nome: '4D Bottom D:D (Delta Drive), Wide Ball',
  massa: g(
    5.5,
    fonte(
      'fandom', 'https://beyblade.fandom.com/wiki/Performance_Tip_-_Delta_Drive',
      'Weight=5.5 grams; a malha é a ponta completa Wide Ball do STL do dono, 21,01 mm (a Fandom dá 20,89)'
    )
  ),
  geometria: 'bo-dd',
  // D:D, fundo 4D: ponta e track numa peça só. O rotor de 3 pontas gira à mão e põe uma de 3 pontas embaixo: Wide Ball (Defesa, a do STL), Flat (Ataque,
  // 20,25 mm de altura) e Sharp (Stamina, 21,19 mm, 40°) (Fandom, Performance Tip - Delta Drive). Só a Wide Ball tem malha
  forma: 'bola',
  raio: faixaMm(
    4.2, 4.5,
    fonte(
      'stl', 'STL do dono (acervo/modelagem/fisica/variares-d-d/bo-dd-ponta--wide-ball--plastico.stl)', 'esfera ajustada entre 0,6 e 1,5 mm de altura: ~4,4 mm'
    )
  ),
  atrito: faixa(0.10, 0.45, fonte('literatura', 'POM × PA; ABS × aço')),
  raioGiro: faixaMm(0.02, 1.0, fonte('design', 'arcade: a ponta gasta menos giro', 'estimativa real: 0.2–1.0 mm')),
  fundo4d: {
    contornoAcimaDe: mm(
      2.75,
      fonte(
        'stl', 'bo-dd-corpo--plastico.stl',
        'o corpo do D:D (r 13,07 mm, até 21,0) começa em y 2,751 na montagem; abaixo é a Wide Ball, que toca pelo modelo de src/sim/tips/'
      )
    ),
  },
  // Flat e Sharp: sem malha e sem raio publicado, só o contato. aproximação: a altura da ponta (Flat −0,64 mm, Sharp +0,30 mm contra a Wide Ball) não muda
  // no jogo (a malha é uma só); o raio é estimativa (a Flat entre a face plana da XF e a RF, a Sharp pela faixa da S, ângulo de 40°)
  variantes: {
    flat: {
      forma: 'flat',
      raio: faixaMm(
        2.0, 3.5,
        fonte('estimativa', 'Flat do D:D: altura 20,25 mm na Fandom, sem raio publicado', 'entre as pontas planas do jogo (XF 2,6–2,8; WF 2,3–2,5; HF 1,8)')
      ),
      atrito: faixa(0.10, 0.45, fonte('literatura', 'POM × PA; ABS × aço')),
      raioGiro: faixaMm(0.02, 0.5, fonte('design', 'arcade: a ponta gasta menos giro', 'estimativa real: 0.1–0.5 mm')),
    },
    sharp: {
      forma: 'afiada',
      raio: faixaMm(
        0.3, 1.0,
        fonte(
          'estimativa', 'Sharp do D:D: altura 21,19 mm e ângulo de 40° na Fandom, o raio do ápice não é publicado',
          'a faixa das pontas afiadas do jogo (S 0,5–1,0)'
        )
      ),
      atrito: faixa(0.10, 0.45, fonte('literatura', 'POM × PA; ABS × aço')),
      raioGiro: faixaMm(0.01, 0.3, fonte('design', 'arcade: a ponta gasta menos giro', 'estimativa real: 0.05–0.3 mm')),
    },
  },
});
