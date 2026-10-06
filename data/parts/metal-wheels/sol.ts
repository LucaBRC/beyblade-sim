// claude---(integra-modelos) Sol Blaze V145AS (malha feita no Blender, acervo/modelagem/fisica/sol-blaze/mw-sol.stl)
import { fonte, g, metalWheel } from '../../../src/content/autoria.ts';

export default metalWheel({
  id: 'sol',
  nome: 'Fusion Wheel Sol',
  massa: g(
    33.6,
    fonte(
      'fandom', 'Fusion Wheel - Sol: https://beyblade.fandom.com/wiki/Fusion_Wheel_-_Sol',
      'wikitext pela API do MediaWiki (03-10-2026); a Beywiki não tem a página'
    )
  ),
  geometria: 'mw-sol',
});
