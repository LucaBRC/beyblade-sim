// claude---(leva-dump-soltas)
// Forbidden Ionis ED145FB (Takara: Forbidden Eonis, BB-116 Random Booster Vol. 8 Jade Jupiter; Hasbro B-135), das peças do dump do 3DS. Massas da Fandom
// (wikitext pela API do MediaWiki, 06-10-2026): face 1,0 + Energy Ring 2,8 + Forbidden 31,7 + ED145 3,6 + FB 0,6 = 39,7 g
import { bey, faixaMm, fonte } from '../../src/content/autoria.ts';

export default bey({
  id: 'forbidden-ionis-ed145fb',
  nome: 'Forbidden Ionis ED145FB',
  sentido: 'direita',
  tipo: 'equilibrio',
  fonteTipo: fonte(
    'fandom', 'https://beyblade.fandom.com/wiki/Forbidden_Ionis_ED145FB',
    'Type=Balance, SpinDirection=Right-Spin (infobox; Takara: Forbidden Eonis, BB-116; a Hasbro B-135 chama Ionis)'
  ),
  pecas: { face: 'ionis', clearWheel: 'ionis', metalWheel: 'forbidden', track: 'ed145', tip: 'fb' },
  // sem STL do bey montado: o hR que põe a ponta dentro do track tanto quanto nos 3 beys com STL
  alturaDaRoda: faixaMm(16.30, 17.11, fonte('estimativa', 'encaixe ponta × track dos beys com STL',
    'folga crua ponta × track (a conta do tests/content/pilha-bey.test.ts) de −3,10 (Storm, hR 15,0) a −3,69 mm (Rock no 14,5 do STL; Flame −3,44 no 18,0): o hR que dá o meio dessa faixa (−3,40 mm) com as malhas deste bey (FB × ED145: -5,51 mm no hR 15,0); o Spiral Lyre ED145MF (mesmo track, STL do dono, hR 18,29) com a MF de 11,0 mm no lugar da FB de 9,0 dá 16,30 pela diferença de ponta: a faixa vai de 16,30 ao estimado (17,11). O estimador erra até 2,5 mm (mediana 0,46; src/content/oficina-combo.ts)')),
});
