// claude---(integra-modelos) Sol Blaze V145AS (malha feita no Blender, acervo/modelagem/fisica/sol-blaze/fo-blaze.stl)
import { face, fonte, g } from '../../../src/content/autoria.ts';

export default face({
  id: 'blaze',
  nome: 'Face Bolt Blaze',
  massa: g(
    1.0,
    fonte(
      'fandom', 'Face Bolt - Blaze: https://beyblade.fandom.com/wiki/Face_Bolt_-_Blaze',
      'wikitext pela API do MediaWiki (03-10-2026); a Beywiki não tem a página'
    )
  ),
  geometria: 'fo-blaze',
});
