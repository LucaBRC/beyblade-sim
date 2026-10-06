// claude---(leva-dump-soltas)
// L-Drago Destructor (giro ESQUERDO), versão do dump do 3DS do Metal Frame da roda 4D. A malha é a CW_Destructor (o nome do dump está trocado: o volume e a
// altura
// dela são os do frame do STL do dono, 5,311 contra 5,314 cm³). Peça alternativa à 'l-drago-destroy' (a do STL do dono, que o bey
// l-drago-destroy-f-s usa). Sem bey de fábrica que a use, a Oficina a mostra bloqueada ("sem bey de referência"): o bloqueio do L-Drago continua.
// densidade: 7,14 g/cm³ (37,9 g em 5,311 cm³), dentro do teto de 7,5, sem exceção. As faces vermelhas da malha (225 faces, y 3,85 a 9,0) contam como metal (uma
// massa só)
import { fonte, g, metalWheel } from '../../../src/content/autoria.ts';

export default metalWheel({
  id: 'l-drago-destructor-dump',
  nome: '4D Fusion Wheel L-Drago Destructor (Metal Frame, dump 3DS, giro esquerdo)',
  massa: g(37.9, fonte('fandom', 'Fusion Wheel - L-Drago Destructor: https://beyblade.fandom.com/wiki/Fusion_Wheel_-_L-Drago_Destructor',
    'Metal Frame 37.9 grams; wikitext pela API do MediaWiki, 03-10-2026. Malha CW_Destructor do dump do 3DS')),
  geometria: 'mw-l-drago-destructor-dump',
});
