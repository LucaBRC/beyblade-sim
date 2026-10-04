// claude---(sistema-4d)
import { fonte, g, metalWheel } from '../../../src/content/autoria.ts';

export default metalWheel({
  id: 'diablo',
  nome: '4D Fusion Wheel Diablo',
  // roda 4D: Metal Frame 25,4 g + Core 26 g (Fandom; Beywiki 25,35 + 25,94), as duas de zinco. A malha é frame + core
  // (claude---(integra-stl) mw-diablo--metal.stl do STL do dono, 7,75 g/cm³ com 51,4 g), então a roda é uma peça de metal
  // uniforme com a massa total; a posição do frame não muda com o modo
  massa: g(51.4, fonte('fandom', 'Fusion Wheel - Diablo: https://beyblade.fandom.com/wiki/Fusion_Wheel_-_Diablo',
    'Beywiki dá 51,26 g (http://wiki.worldbeyblade.org/index.php?title=Diablo_Nemesis_X:D); lido da cópia local do wikitext (D:\\searchbeyblade\\lote-3)')),
  geometria: 'mw-diablo',
});
