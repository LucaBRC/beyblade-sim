// claude---(integra-stl) L-Drago Destroy F:S: o Metal Frame da roda 4D (malha do STL do dono, frame na pose do modo Ataque,
// acervo/modelagem/fisica/l-drago-destroy-f-s/mw-l-drago-destroy-frame-ataque--metal.stl). O Core (PC + borracha) entra como
// a clear wheel do bey (data/parts/clear-wheels/l-drago-destroy.ts): o bey não tem Energy Ring, e só assim o contorno tem o
// metal do frame, o PC dos ressaltos e a borracha das aletas, e o frame pode girar sobre o core no modo Absorção
import { fonte, g, metalWheel } from '../../../src/content/autoria.ts';

export default metalWheel({
  id: 'l-drago-destroy',
  nome: '4D Fusion Wheel L-Drago Destroy (Metal Frame)',
  massa: g(37.9, fonte('fandom', 'Fusion Wheel - L-Drago Destructor: https://beyblade.fandom.com/wiki/Fusion_Wheel_-_L-Drago_Destructor',
    'Metal Frame 37.9 grams; a roda inteira 43.7 grams (frame + core 5,8 g); wikitext pela API do MediaWiki, 03-10-2026. Beywiki dá 38,51 g')),
  geometria: 'mw-l-drago-destroy',
});
