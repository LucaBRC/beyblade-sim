// claude---(leva-dump-soltas)
// Forbidden Ionis 130D (Takara: Forbidden Eonis 130D, BB-116 Random Booster Vol. 8, a versão verde; a Fandom a lista como variação do ED145FB), das peças do dump do 3DS. Massas da Fandom (06-10-2026): face 1,0 + Energy Ring 2,8 + Forbidden 31,7 + 130 1,3 + D 0,7 = 37,5 g
import { bey, faixaMm, fonte } from '../../src/content/autoria.ts';

export default bey({
  id: 'forbidden-ionis-130d',
  nome: 'Forbidden Ionis 130D',
  sentido: 'direita',
  tipo: 'equilibrio',
  fonteTipo: fonte('fandom', 'https://beyblade.fandom.com/wiki/Forbidden_Eonis_130D', 'Type=Balance, SpinDirection=Right-Spin (infobox; só Takara, versão verde do Forbidden Eonis ED145FB)'),
  pecas: { face: 'ionis', clearWheel: 'ionis', metalWheel: 'forbidden', track: '130', tip: 'd' },
  // sem STL do bey montado: o hR que põe a ponta dentro do track tanto quanto nos 3 beys com STL
  alturaDaRoda: faixaMm(15.77, 16.37, fonte('estimativa', 'encaixe ponta × track dos beys com STL',
    'folga crua ponta × track (a conta do tests/content/pilha-bey.test.ts) de −3,10 (Storm, hR 15,0) a −3,69 mm (Rock no 14,5 do STL; Flame −3,44 no 18,0): o hR que dá o meio dessa faixa (−3,40 mm) com as malhas deste bey (D × 130: -4,47 mm no hR 15,0)')),
});
