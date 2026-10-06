// claude---(integra-modelos) Sol Blaze V145AS (malha feita no Blender, acervo/modelagem/fisica/sol-blaze/cw-blaze.stl)
import { clearWheel, fonte, g } from '../../../src/content/autoria.ts';

export default clearWheel({
  id: 'blaze',
  nome: 'Energy Ring Blaze',
  massa: g(
    3.0,
    fonte(
      'fandom', 'Energy Ring - Blaze: https://beyblade.fandom.com/wiki/Energy_Ring_-_Blaze',
      'wikitext pela API do MediaWiki (03-10-2026); a Beywiki não tem a página'
    )
  ),
  geometria: 'cw-blaze',
});
