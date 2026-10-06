// claude---(integra-assets) Storm Pegasus 105RF (Takara BB-28), versão v2 do STL do dono (acervo/modelagem/storm-pegasus-105rf-v2): entra como bey à parte; a
// v1 (storm-pegasus-105rf) fica.
// Massas da Fandom (wikitext pela API do MediaWiki, 04-10-2026): face 1,0 + Energy Ring Pegasus I 2,9 + Storm 30,4 + 105 1,1 + RF 0,8 = 36,2 g
import { bey, faixaMm, fonte } from '../../src/content/autoria.ts';

export default bey({
  id: 'storm-pegasus-105rf-v2',
  nome: 'Storm Pegasus 105RF v2',
  sentido: 'direita',
  tipo: 'ataque',
  fonteTipo: fonte(
    'fandom', 'https://beyblade.fandom.com/wiki/Storm_Pegasus_105RF',
    'Type=Attack, SpinDirection=Right-Spin (infobox, wikitext pela API do MediaWiki, 04-10-2026)'
  ),
  pecas: { face: 'pegasus-v2', clearWheel: 'pegasus-i', metalWheel: 'storm', track: '105', tip: 'rf-v2' },
  alturaDaRoda: faixaMm(14.658, 14.898, fonte('stl', 'montagem do STL do dono (acervo/modelagem/storm-pegasus-105rf-v2/medidas-montagem.json)',
    'menor fundo da roda a r ≥ 16 mm a 14,778 mm do fundo da ponta (a v1 usa 15,0); a faixa é ±0,12')),
});
