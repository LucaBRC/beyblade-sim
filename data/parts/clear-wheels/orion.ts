// claude---(integra-assets)
import { clearWheel, fonte, g } from '../../../src/content/autoria.ts';
export default clearWheel({
  id: 'orion',
  nome: '4D Energy Ring Orion',
  massa: g(
    3.0,
    fonte(
      'fandom', 'https://beyblade.fandom.com/wiki/Energy_Ring_-_Orion',
      'Weight=3.0 grams; a malha é a CW_Orion do dump (1540 triângulos; o STL do dono tem 1538 depois de soldar)'
    )
  ),
  geometria: 'cw-orion',
});
