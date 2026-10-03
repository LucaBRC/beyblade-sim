// claude---(beys-lote-a)
// tipo oficial: defesa (http://wiki.worldbeyblade.org/index.php?title=Clay_Aries_ED145B, "beyblade type = Defense")
import { bey, faixaMm, fonte } from '../../src/content/autoria.ts';

export default bey({
  id: 'rock-aries-ed145b',
  nome: 'Rock Aries ED145B',
  sentido: 'direita',
  // claude---(janela-arcade) tipo oficial pela Beywiki (wikitext pela API do MediaWiki, 03-10-2026)
  tipo: 'defesa',
  fonteTipo: fonte('fandom', 'https://beyblade.fandom.com/wiki/Rock_Aries_ED145B', 'Type=Defense (infobox)'),
  // combo da Hasbro (Takara: Clay Aries ED145B, Light Wheel Clay); a Rock do jogo é o molde de 0 cilindros (31,4 g)
  pecas: { face: 'aries', clearWheel: 'aries', metalWheel: 'rock', track: 'ed145', tip: 'b' },
  // sem STL do bey montado: o hR que põe a ponta dentro do track tanto quanto nos 3 beys com STL
  alturaDaRoda: faixaMm(14.32, 14.91, fonte('estimativa', 'encaixe ponta × track dos beys com STL',
    'folga crua ponta × track (a conta do tests/content/pilha-bey.test.ts) de −3,10 (Storm, hR 15,0) a −3,69 mm (Rock no 14,5 do STL; Flame −3,44 no 18,0): o hR que dá essa folga com as malhas deste bey (B × ED145: −3,01 mm no hR 15,0)')),
});
