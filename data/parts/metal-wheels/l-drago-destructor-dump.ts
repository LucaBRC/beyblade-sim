// claude---(leva-dump-soltas)
// L-Drago Destructor (giro ESQUERDO), versão do dump do 3DS (MW_L_Drago3) do Metal Frame da roda 4D. Peça alternativa à 'l-drago-destroy' (a do STL do dono, que o bey
// l-drago-destroy-f-s usa). Sem bey de fábrica que a use, a Oficina a mostra bloqueada ("sem bey de referência"): o bloqueio do L-Drago continua.
// aproximação: medido 7,499 g/cm³ (37,9 g em 5,054 cm³) contra o teto de 7,5 do teste de densidade; o frame do dump tem uns 12% menos volume que o zamak (~6,6) pede,
// como a Diablo e a Fang. Passa sem exceção, o sim usa a massa da Fandom e só a forma
import { fonte, g, metalWheel } from '../../../src/content/autoria.ts';

export default metalWheel({
  id: 'l-drago-destructor-dump',
  nome: '4D Fusion Wheel L-Drago Destructor (Metal Frame, dump 3DS, giro esquerdo)',
  massa: g(37.9, fonte('fandom', 'Fusion Wheel - L-Drago Destructor: https://beyblade.fandom.com/wiki/Fusion_Wheel_-_L-Drago_Destructor',
    'Metal Frame 37.9 grams; wikitext pela API do MediaWiki, 03-10-2026. Malha MW_L_Drago3 do dump do 3DS')),
  geometria: 'mw-l-drago-destructor-dump',
});
