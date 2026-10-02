// claude---(dados-slice)
import { bey, faixaMm, fonte } from '../../src/content/autoria.ts';

export default bey({
  id: 'rock-leone-145wb',
  nome: 'Rock Leone 145WB',
  sentido: 'direita',
  pecas: { face: 'leone', clearWheel: 'leone', metalWheel: 'rock', track: '145', tip: 'wb' },
  alturaDaRoda: faixaMm(14.5, 17.0, fonte('stl', 'Rock_Leone.STL', 'dá 14,5; o 145 sugere ~17')),
});
