// claude---(integra-assets)
import { fonte, g, metalWheel } from '../../../src/content/autoria.ts';
export default metalWheel({
  id: 'lightning',
  nome: 'Fusion Wheel Lightning',
  massa: g(
    30.0,
    fonte(
      'fandom', 'https://beyblade.fandom.com/wiki/Fusion_Wheel_-_Lightning',
      'Weight=30.0 grams (wikitext pela API, 04-10-2026); a malha do STL do dono é uma casca fina (9,4 g/cm³ implícitos), a massa é a da Fandom'
    )
  ),
  geometria: 'mw-lightning',
});
