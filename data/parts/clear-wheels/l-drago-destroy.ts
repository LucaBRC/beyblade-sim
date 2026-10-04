// claude---(integra-stl) L-Drago Destroy F:S: o Core da roda 4D no lugar da clear wheel (o bey não tem Energy Ring; ver
// data/parts/metal-wheels/l-drago-destroy.ts). PC turquesa com 3 aletas e 3 frisos de borracha (Beywiki: PC + PVC; fotos
// Takara da Fandom); a malha (acervo/modelagem/fisica/l-drago-destroy-f-s/mw-l-drago-destroy-core--pc-e-borracha.stl) é o
// core inteiro, e a borracha entra no contorno pelo STL dela (pipeline/fontes-modelagem.ts). Fica sob o frame: a posição
// vem de `clearWheelSobARoda` no bey
import { clearWheel, fonte, g } from '../../../src/content/autoria.ts';

export default clearWheel({
  id: 'l-drago-destroy',
  nome: '4D Core L-Drago Destroy (PC + borracha)',
  massa: g(5.8, fonte('fandom', 'Fusion Wheel - L-Drago Destructor: https://beyblade.fandom.com/wiki/Fusion_Wheel_-_L-Drago_Destructor',
    'Core 5.8 grams; wikitext pela API do MediaWiki, 03-10-2026. Beywiki dá 5,82 g')),
  geometria: 'cw-l-drago-destroy',
});
