// claude---(beys-lote-a)
// tipo oficial: defesa (https://beyblade.fandom.com/wiki/Rock_Zurafa_R145WB, "a Defense Type Beyblade"; a Beywiki não tem a
// página do Rock Giraffe R145WB, só o BB-78 na lista de produtos)
import { bey, faixaMm, fonte } from '../../src/content/autoria.ts';

export default bey({
  id: 'rock-zurafa-r145wb',
  nome: 'Rock Zurafa R145WB',
  sentido: 'direita',
  // claude---(janela-arcade) tipo oficial pela Beywiki (wikitext pela API do MediaWiki, 03-10-2026)
  tipo: 'defesa',
  fonteTipo: fonte('fandom', 'https://beyblade.fandom.com/wiki/Rock_Zurafa_R145WB', 'Type=Defense (infobox)'),
  pecas: { face: 'zurafa', clearWheel: 'zurafa', metalWheel: 'rock', track: 'r145', tip: 'wb' },
  // sem STL do bey montado: o hR que põe a ponta dentro do track tanto quanto nos 3 beys com STL
  alturaDaRoda: faixaMm(14.31, 14.9, fonte('estimativa', 'encaixe ponta × track dos beys com STL',
    'folga crua ponta × track (a conta do tests/content/pilha-bey.test.ts) de −3,10 (Storm, hR 15,0) a −3,69 mm (Rock no 14,5 do STL; Flame −3,44 no 18,0): o hR que dá essa folga com as malhas deste bey (WB × R145: −3,00 mm no hR 15,0)')),
});
