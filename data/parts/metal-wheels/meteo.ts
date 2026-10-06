// claude---(dados-slice)
import { fonte, g, metalWheel } from '../../../src/content/autoria.ts';

export default metalWheel({
  id: 'meteo',
  nome: 'Fusion Wheel Meteo',
  massa: g(
    28.3, fonte('fandom', 'Fusion Wheel - Meteo: https://beyblade.fandom.com/wiki/Fusion_Wheel_-_Meteo', 'só o Fandom lista (o Meteo não existe na Beywiki)')
  ),
  geometria: 'mw-meteo',
});
