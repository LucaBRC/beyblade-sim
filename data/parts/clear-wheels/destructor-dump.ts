// claude---(leva-dump-soltas)
// L-Drago Destructor (giro ESQUERDO), versão do dump do 3DS do 4D Core: PC + borracha (5,8 g em 5,054 cm³: 1,15 g/cm³). A malha é a MW_L_Drago3 (o nome do dump
// está trocado:
// o volume e a altura dela são os do core do STL do dono). A borracha são as aletas de fora (1A, 840 faces); o PC é a 0A. Peça alternativa
// à 'l-drago-destroy' (a do STL do dono, que o bey l-drago-destroy-f-s usa). Sem bey de fábrica que a use, a Oficina a mostra bloqueada ("sem bey de
// referência").
import { clearWheel, fonte, g } from '../../../src/content/autoria.ts';

export default clearWheel({
  id: 'destructor-dump',
  nome: '4D Core L-Drago Destructor (dump 3DS, giro esquerdo)',
  massa: g(5.8, fonte('fandom', 'Fusion Wheel - L-Drago Destructor: https://beyblade.fandom.com/wiki/Fusion_Wheel_-_L-Drago_Destructor',
    'Core 5.8 grams; wikitext pela API do MediaWiki, 03-10-2026. Malha MW_L_Drago3 do dump do 3DS: duas submalhas (PC 0A e borracha 1A) numa só')),
  geometria: 'cw-destructor-dump',
});
