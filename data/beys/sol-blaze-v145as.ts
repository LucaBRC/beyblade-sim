// claude---(integra-modelos) Sol Blaze V145AS: todas as peças com malha feita no Blender (03-10-2026), massas da Fandom
// tipo oficial: Balance (https://beyblade.fandom.com/wiki/Sol_Blaze_V145AS)
import { bey, faixaMm, fonte } from '../../src/content/autoria.ts';

export default bey({
  id: 'sol-blaze-v145as',
  nome: 'Sol Blaze V145AS',
  sentido: 'direita',
  tipo: 'equilibrio',
  fonteTipo: fonte(
    'fandom', 'https://beyblade.fandom.com/wiki/Sol_Blaze_V145AS',
    'Type=Balance, SpinDirection=Right-Spin (infobox, wikitext pela API do MediaWiki, 03-10-2026)'
  ),
  pecas: { face: 'blaze', clearWheel: 'blaze', metalWheel: 'sol', track: 'v145', tip: 'as' },
  // o hR da montagem do Blender (as malhas foram feitas juntas: mw-sol a 16,924 mm, fundo da borda em 0); a faixa é ±0,12 mm.
  // Pelo método do Earth Eagle (folga crua ponta × track de −3,10 a −3,69 mm, a dos beys com STL) daria 15,50–16,09 mm, mas
  // essa folga vem da baioneta das malhas do dump, que a AS feita à mão não tem; na montagem a AS entra 2,26 mm no V145
  // (o Rock Leone 145WB, no hR dele, entra 2,44)
  alturaDaRoda: faixaMm(16.804, 17.044, fonte('estimativa', 'montagem do Blender (acervo/modelagem/sol-blaze/sol-blaze-v145as.glb)',
    'nó mw-sol a 16,924 mm, com o fundo da borda (r ≥ 16 mm) em 0 no quadro da peça; folga crua AS × V145 −2,26 mm')),
});
