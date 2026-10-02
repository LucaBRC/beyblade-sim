// claude---(dados-slice)
import { bey, faixaMm, fonte } from '../../src/content/autoria.ts';

export default bey({
  id: 'meteo-l-drago-lw105lf',
  nome: 'Meteo L-Drago LW105LF',
  sentido: 'esquerda',
  pecas: { face: 'l-drago', clearWheel: 'l-drago-ii', metalWheel: 'meteo', track: 'lw105', tip: 'lf' },
  alturaDaRoda: faixaMm(14.5, 15.5, fonte('estimativa', 'sem STL; igual ao Storm')),
});
