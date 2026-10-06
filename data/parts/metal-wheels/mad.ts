// claude---(leva-thingiverse) Light Wheel de PLÁSTICO (a Dark em plástico); o contato do jogo trata toda roda como metal (src/content/contorno-bey.ts)
import { fonte, g, metalWheel } from '../../../src/content/autoria.ts';

export default metalWheel({
  id: 'mad',
  nome: 'Light Wheel Mad (plástico, equivalente da Dark)',
  massa: g(6.0, fonte('fandom', 'https://beyblade.fandom.com/wiki/Light_Wheel_-_Mad', 'Weight=6.0 grams (wikitext pela API do MediaWiki, 06-10-2026); Hybrid Wheel System, Random Booster Light Vol. 1 (Mad Cancer CH120FS, Mad Leone 145B, Mad Bull C145HF...)')),
  geometria: 'mw-mad',
  // claude---(juntar-6) material: plástico no contorno da peça inteira (o encaixe de roda de metal diria metal). Fonte: Fandom (Light Wheel - Mad:
  // https://beyblade.fandom.com/wiki/Light_Wheel_-_Mad) e Beywiki (Light_Wheel): Light Wheel é uma roda de plástico, "uses plastic instead of metal"
  material: 'plastico',
});
