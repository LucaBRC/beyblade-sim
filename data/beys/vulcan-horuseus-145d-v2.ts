// claude---(leva-v2-a) vulcan-horuseus-145d-v2: o mesmo bey da v1 pelo STL do dono (Vulcan horuseus.stl (ikpoo), acervo/modelagem/vulcan-horuseus-145d-v2):
// entra como bey à parte, a v1 fica.
// Os corpos do STL são cópias das malhas do dump (acervo/modelagem/vulcan-horuseus-145d-v2/identificacao.json): a física reaproveita as peças da v1; só o
// visual muda.
// claude---(beys-lote-b)
// tipo oficial: defesa (http://wiki.worldbeyblade.org/index.php?title=Vulcan_Horuseus_145D)
import { bey, faixaMm, fonte } from '../../src/content/autoria.ts';

export default bey({
  id: 'vulcan-horuseus-145d-v2',
  nome: 'Vulcan Horuseus 145D v2',
  sentido: 'direita', // Fandom (Vulcan_Horuseus_145D): Right-Spin
  // claude---(janela-arcade) tipo oficial pela Beywiki (wikitext pela API do MediaWiki, 03-10-2026)
  tipo: 'defesa',
  fonteTipo: fonte('fandom', 'https://beyblade.fandom.com/wiki/Vulcan_Horuseus_145D', 'Type=Defense (infobox)'),
  pecas: { face: 'horuseus-v2', clearWheel: 'horuseus', metalWheel: 'vulcan', track: '145', tip: 'd' },
  alturaDaRoda: faixaMm(15.338, 15.578, fonte('stl', 'montagem do STL do dono (acervo/modelagem/vulcan-horuseus-145d-v2/medidas-montagem.json)',
    'menor fundo da roda a r ≥ 16 mm a 15,458 mm do fundo da ponta; a faixa é ±0,12 (a v1 usava uma estimativa)')),
});
