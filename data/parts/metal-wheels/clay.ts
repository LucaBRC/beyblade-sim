// claude---(leva-thingiverse) Light Wheel de PLÁSTICO (a Rock em plástico); o contato do jogo trata toda roda como metal (src/content/contorno-bey.ts)
import { fonte, g, metalWheel } from '../../../src/content/autoria.ts';

export default metalWheel({
  id: 'clay',
  nome: 'Light Wheel Clay (plástico, equivalente da Rock)',
  // aproximação: a Fandom (Light Wheel - Clay) não publica o peso. A Beywiki (Light_Wheel): as Light Wheels pesam "approximately 5 - 6 grams", e a Fandom dá
  // 6,0 g à Mad (a outra
  // Light Wheel, mesma classe). Usado 6,0 g (densidade 1,34 g/cm³ no volume por voxel da malha, 4,47 cm³: a malha do rip é aberta, 17%)
  massa: g(
    6.0,
    fonte(
      'beywiki', 'http://wiki.worldbeyblade.org/index.php?title=Light_Wheel',
      'aproximação: "approximately 5 - 6 grams"; 6,0 g como a Mad (Fandom); 6,0 g em 4,47 cm³ (voxel) = 1,34 g/cm³'
    )
  ),
  geometria: 'mw-clay',
  // claude---(juntar-6) material: plástico no contorno da peça inteira (o encaixe de roda de metal diria metal). Fonte: Beywiki (Light_Wheel:
  // http://wiki.worldbeyblade.org/index.php?title=Light_Wheel) e Fandom (Light Wheel - Clay: https://beyblade.fandom.com/wiki/Light_Wheel_-_Clay): Light Wheel
  // é uma roda de plástico, "uses plastic instead of metal"
  material: 'plastico',
});
