// claude---(leva-dump-soltas)
// Rock Orso D125B (Takara: BB-51 Booster, Metal Fusion; Hasbro: Rock Orso), das peças do dump do 3DS. Massas da Fandom (wikitext pela API do MediaWiki,
// 06-10-2026): face 1,0 + Energy Ring 3,1 + Rock 31,4 + D125 1,7 + B 0,6 = 37,8 g
import { bey, faixaMm, fonte } from '../../src/content/autoria.ts';

export default bey({
  id: 'rock-orso-d125b',
  nome: 'Rock Orso D125B',
  sentido: 'direita',
  tipo: 'defesa',
  fonteTipo: fonte(
    'fandom', 'https://beyblade.fandom.com/wiki/Rock_Orso',
    'Type=Defense (infobox; sem SpinDirection na página: giro direito, como todo bey padrão da Metal Fusion; BB-51)'
  ),
  pecas: { face: 'orso', clearWheel: 'orso', metalWheel: 'rock', track: 'd125', tip: 'b' },
  // sem STL do bey montado: o hR que põe a ponta dentro do track tanto quanto nos 3 beys com STL
  alturaDaRoda: faixaMm(11.33, 13.33, fonte('estimativa', 'encaixe ponta × track dos beys com STL',
    'folga crua ponta × track (a conta do tests/content/pilha-bey.test.ts) de −3,10 (Storm, hR 15,0) a −3,69 mm (Rock no 14,5 do STL; Flame −3,44 no 18,0): o hR que dá o meio dessa faixa (−3,40 mm) com as malhas deste bey (B × D125: -0,73 mm no hR 15,0); sem STL com o track D125: faixa de ±1,0 mm, a incerteza do estimador (mediana 0,46, p90 2,55 mm; src/content/oficina-combo.ts)')),
});
