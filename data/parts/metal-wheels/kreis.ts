// claude---(integra-assets)
import { fonte, g, metalWheel } from '../../../src/content/autoria.ts';
export default metalWheel({
  id: 'kreis',
  nome: '4D Fusion Wheel Kreis (Metal Frame + Core)',
  massa: g(
    42.9,
    fonte(
      'fandom', 'https://beyblade.fandom.com/wiki/Fusion_Wheel_-_Kreis',
      'Weight=42.9 grams, frame 21.7 + core 21.2 (wikitext pela API, 04-10-2026); a malha é a roda inteira na pose Defesa do STL do dono (frame 0° sobre o core)'
    )
  ),
  geometria: 'mw-kreis',
});
