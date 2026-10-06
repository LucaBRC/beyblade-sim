// claude---(integra-assets)
import { clearWheel, fonte, g } from '../../../src/content/autoria.ts';
export default clearWheel({
  id: 'tempo',
  nome: 'Energy Ring Tempo',
  massa: g(
    2.7,
    fonte(
      'fandom', 'https://beyblade.fandom.com/wiki/Energy_Ring_-_Tempo',
      'Weight=2.7 grams (WBO 2,71 g); a malha é a CW_Tempo do dump (2744 triângulos, igual ao STL do dono)'
    )
  ),
  geometria: 'cw-tempo',
});
