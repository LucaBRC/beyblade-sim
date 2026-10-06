// claude---(integra-modelos) Sol Blaze V145AS (malha feita no Blender, acervo/modelagem/fisica/sol-blaze/tr-v145.stl).
// O V145 tem uma placa que troca o modo (Attack / Defense, Fandom); o jogo fica com a pose da malha, sem modo.
import { fonte, g, mm, track } from '../../../src/content/autoria.ts';

export default track({
  id: 'v145',
  nome: 'Spin Track V145 (Variable 145)',
  massa: g(
    3.9,
    fonte(
      'fandom', 'Spin Track - Variable 145: https://beyblade.fandom.com/wiki/Spin_Track_-_Variable_145',
      'wikitext pela API do MediaWiki (03-10-2026); a Beywiki não tem a página'
    )
  ),
  geometria: 'tr-v145',
  altura: mm(14.5, fonte('stl', 'modelagem Blender (03-10-2026): tr-v145.stl', 'a malha tem 14,49 mm; "145" é a altura, 14,5 mm, como no 145')),
});
