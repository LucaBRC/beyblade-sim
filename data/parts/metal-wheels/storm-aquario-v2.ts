// claude---(leva-v2-a)
import { fonte, g, metalWheel } from '../../../src/content/autoria.ts';

export default metalWheel({
  id: 'storm-aquario-v2',
  nome: 'Fusion Wheel Storm (v2, do STL do Aquario)',
  massa: g(
    30.4,
    fonte(
      'fandom', 'Fusion Wheel - Storm: https://beyblade.fandom.com/wiki/Fusion_Wheel_-_Storm',
      'a mesma massa da roda Storm da v1 (30,4 g, também na Beywiki); malha do STL do dono, remodelada: 6808 triângulos contra 2466 do dump'
    )
  ),
  geometria: 'mw-storm-aquario-v2',
});
