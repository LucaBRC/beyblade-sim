// claude---(leva-v2-a)
import { faixa, faixaMm, fonte, g, mm, tip } from '../../../src/content/autoria.ts';

export default tip({
  id: 'hf-s-v2',
  nome: 'Performance Tip HF/S no modo S (Spike), do STL do dono',
  massa: g(
    0.9,
    fonte(
      'fandom', 'Performance Tip - Hole Flat/Spike: https://beyblade.fandom.com/wiki/Performance_Tip_-_Hole_Flat/Spike',
      'a mesma massa da peça da v1 (0,9 g, também na Beywiki)'
    )
  ),
  geometria: 'bo-hf-s-v2',
  // O STL do dono está no modo S (distância de superfície ao BO_HF_S_S do dump: média 0,10 mm, máx 0,41; ao BO_HF_S_HF: 0,31 e 1,41;
  // aquario-registro.json): a afiada sai 1 mm abaixo do anel plano. A v1 usa o modo HF (o de ataque); aqui a física segue a malha, o modo S.
  forma: 'afiada',
  raio: faixaMm(0.5, 1.0, fonte('estimativa',
    'perfil do STL do dono (bo-hf-s-v2--plastico.stl): cone de meio-ângulo ~69° (z 0,17 a r 0,5; 0,38 a r 1,0; 0,57 a r 1,5) com o ápice arredondado',
    'a malha não resolve o raio do ápice; a mesma faixa da S (data/parts/tips/s.ts)')),
  atrito: faixa(0.10, 0.45, fonte('literatura', 'POM × PA; ABS × aço')),
  raioGiro: faixaMm(0.01, 0.3, fonte('design', 'arcade: a ponta gasta menos giro', 'estimativa real: 0.05–0.3 mm')),
  // claude---(modos-motor) o modo HF (Hole Flat) como variante do contato, para o modo `hf` do Storm Aquario 100HF/S v2 (a troca é entre batalhas: Fandom,
  // Performance_Tip_-_Hole_Flat/Spike: "The tip can be changed in between battles, from Hole Flat to Spike"). Os números são os do `hf-s` (BO_HF_S_HF, o anel
  // plano de r 1,55 a 2,19 mm), com a calibração da família `flatPlastico` dele (alvos-pontas.ts: `hf-s` no `storm-aquario-100hf-s`; o patch
  // `tips.hf-s.raioGiro` é o meio da faixa, o mesmo valor que a variante usa sem patch).
  // Limite do modelo: só o contato muda; o HF de verdade fica 1,03 mm mais baixo.
  variantes: {
    hf: {
      forma: 'flat',
      raio: mm(2.19, fonte('dump-3ds', 'BO_HF_S_HF',
        'a_face: a face plana é o anel de r 1,55 a 2,19 em y 0,03 (de revolução); a mesma medida do `hf-s` (data/parts/tips/hf-s.ts)')),
      atrito: faixa(0.10, 0.45, fonte('literatura', 'POM × PA; ABS × aço')),
      raioGiro: faixaMm(0.02, 0.5, fonte('design', 'arcade: a ponta gasta menos giro', 'estimativa real: 0.1–0.5 mm')),
    },
  },
});
