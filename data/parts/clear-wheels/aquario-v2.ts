// claude---(leva-v2-a)
import { clearWheel, fonte, g } from '../../../src/content/autoria.ts';

export default clearWheel({
  id: 'aquario-v2',
  nome: 'Energy Ring Aquario (v2)',
  massa: g(
    3.3,
    fonte(
      'fandom', 'Energy Ring - Aquario: https://beyblade.fandom.com/wiki/Energy_Ring_-_Aquario',
      'a mesma massa da peça da v1 (a Beywiki dá 3,2 g, Wind_Aquario_100HF/S); malha do STL do dono, com a forma própria dele'
    )
  ),
  geometria: 'cw-aquario-v2',
});
