// claude---(beys-lote-b)
// tipo oficial: defesa (http://wiki.worldbeyblade.org/index.php?title=Vulcan_Horuseus_145D)
import { bey, faixaMm, fonte } from '../../src/content/autoria.ts';

export default bey({
  id: 'vulcan-horuseus-145d',
  nome: 'Vulcan Horuseus 145D',
  sentido: 'direita', // Fandom (Vulcan_Horuseus_145D): Right-Spin
  // claude---(janela-arcade) tipo oficial pela Beywiki (wikitext pela API do MediaWiki, 03-10-2026)
  tipo: 'defesa',
  fonteTipo: fonte('fandom', 'https://beyblade.fandom.com/wiki/Vulcan_Horuseus_145D', 'Type=Defense (infobox)'),
  pecas: { face: 'horuseus', clearWheel: 'horuseus', metalWheel: 'vulcan', track: '145', tip: 'd' },
  // sem STL do bey montado: o hR que põe a ponta dentro do track tanto quanto nos 3 beys com STL
  alturaDaRoda: faixaMm(14.91, 15.50, fonte('estimativa', 'encaixe ponta × track dos beys com STL',
    'folga crua ponta × track (a conta do tests/content/pilha-bey.test.ts) de −3,10 (Storm, hR 15,0) a −3,69 mm (Rock no 14,5 do STL; Flame −3,44 no 18,0): o hR que dá essa folga com as malhas deste bey (D × 145: −3,60 mm no hR 15,0)')),
});
