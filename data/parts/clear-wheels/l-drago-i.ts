// claude---(integra-assets)
// Pose Upper do STL do dono (cw-l-drago-i--pc--upper.stl); a Rapid-Hit é a mesma ring girada 60° (180° no STL), que o modo do bey faz girando a roda contra ela
import { clearWheel, fonte, g } from '../../../src/content/autoria.ts';
export default clearWheel({
  id: 'l-drago-i',
  nome: 'Energy Ring L-Drago I',
  massa: g(
    3.9,
    fonte(
      'fandom', 'https://beyblade.fandom.com/wiki/Energy_Ring_-_L-Drago_I',
      'Weight=3.9 grams (wikitext pela API, 04-10-2026); o dados.json do lote 1 do acervo dizia 3,7 g, estimado'
    )
  ),
  geometria: 'cw-l-drago-i',
});
