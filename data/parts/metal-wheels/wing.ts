// claude---(integra-assets)
import { fonte, g, metalWheel } from '../../../src/content/autoria.ts';
export default metalWheel({
  id: 'wing',
  nome: '4D Fusion Wheel Wing (Metal Frame + Core)',
  massa: g(
    45.1,
    fonte(
      'fandom', 'https://beyblade.fandom.com/wiki/Fusion_Wheel_-_Wing',
      'aproximação: 45,1 g = frame 16,6 + core 28,5, divididos pelo volume (a ficha); a malha é a MW_Wing do dump, na pose Ironclad Attack (0) de fábrica'
    )
  ),
  geometria: 'mw-wing',
});
