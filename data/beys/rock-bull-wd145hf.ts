// claude---(combos-extras) Rock Bull WD145HF (Takara Tomy BB-44, Random Booster Vol. 3 Stardust Pegasis; Hybrid Wheel System). Sem STL do bey montado.
// Massas (as das peças em data/parts): face 1,0 (regra do dono) + Energy Ring Bull 3,3 + Fusion Wheel Rock 31,4 + Spin Track Wide Defense 145 3,6 + HF 0,6 =
// 39,9 g
import { bey, faixaMm, fonte } from '../../src/content/autoria.ts';

export default bey({
  id: 'rock-bull-wd145hf',
  nome: 'Rock Bull WD145HF',
  sentido: 'direita',
  tipo: 'equilibrio',
  fonteTipo: fonte('fandom', 'https://beyblade.fandom.com/wiki/Rock_Bull_WD145HF', 'Type=Balance, Face Bolt Bull + Energy Ring Bull + Fusion Wheel Rock + Spin Track WD145 + Performance Tip HF (página do bey na Fandom, lida pela busca web em 06-10-2026: a API do MediaWiki devolveu 402)'),
  pecas: { face: 'bull', clearWheel: 'bull', metalWheel: 'rock', track: 'wd145', tip: 'hf' },
  // aproximação: sem STL do bey montado; hR pela conta crua ponta × track (a mesma dos outros beys sem STL). Semente: o Rock Aries ED145B (mesma roda, track de
  // 145), recentrada pela folga
  alturaDaRoda: faixaMm(14.21, 14.80, fonte('estimativa', 'encaixe ponta × track dos beys com STL',
    'folga crua ponta × track (a conta do tests/content/pilha-bey.test.ts) de −3,10 (Storm, hR 15,0) a −3,69 mm (Rock no 14,5 do STL; Flame −3,44 no 18,0): o hR que dá essa folga com as malhas deste bey (HF × WD145)')),
});
