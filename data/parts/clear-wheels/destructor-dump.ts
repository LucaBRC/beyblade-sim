// claude---(leva-dump-soltas)
// L-Drago Destructor (giro ESQUERDO), versão do dump do 3DS (CW_Destructor) do 4D Core: PC + borracha (5,8 g, PC pelo volume: 5,31 cm³ × 1,09 g/cm³). Peça alternativa
// à 'l-drago-destroy' (a do STL do dono, que o bey l-drago-destroy-f-s usa). Sem bey de fábrica que a use, a Oficina a mostra bloqueada ("sem bey de referência").
import { clearWheel, fonte, g } from '../../../src/content/autoria.ts';

export default clearWheel({
  id: 'destructor-dump',
  nome: '4D Core L-Drago Destructor (dump 3DS, giro esquerdo)',
  massa: g(5.8, fonte('fandom', 'Fusion Wheel - L-Drago Destructor: https://beyblade.fandom.com/wiki/Fusion_Wheel_-_L-Drago_Destructor',
    'Core 5.8 grams; wikitext pela API do MediaWiki, 03-10-2026. Malha CW_Destructor do dump do 3DS: duas submalhas (PC e borracha, texturas 0A e 1A) numa só')),
  geometria: 'cw-destructor-dump',
});
