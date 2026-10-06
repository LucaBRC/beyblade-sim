// claude---(assets-l1a)
import { fonte, g, metalWheel } from '../../../src/content/autoria.ts';
export default metalWheel({
  id: 'fang',
  nome: '4D Fusion Wheel Fang',
  // roda 4D: Metal Frame 20,5 g + Core 18,7 g (Fandom, Fusion Wheel - Fang), os dois de zinco. O STL do dono traz a roda numa malha só
  // (a pose de fábrica), então a roda é uma peça de metal uniforme com a massa total; a inversão do frame (modo Counter) não existe no sim
  massa: g(
    39.2,
    fonte(
      'fandom', 'Fusion Wheel - Fang: https://beyblade.fandom.com/wiki/Fusion_Wheel_-_Fang',
      'Weight=39.2 grams = Metal Frame 20,5 + Core 18,7 (wikitext pela API, 04-10-2026)'
    )
  ),
  geometria: 'mw-fang',
});
