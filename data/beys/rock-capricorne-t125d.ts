// claude---(combos-extras) Rock Capricorne T125D (Takara Tomy BB-60, Random Booster Vol. 4 Mirage Virgo; Hybrid Wheel System). Sem STL do bey montado.
// Massas (as das peças em data/parts): face 1,0 (regra do dono) + Energy Ring Capricorn 3,0 + Fusion Wheel Rock 31,4 + Spin Track Tornado 125 1,7 + D 0,7 =
// 37,8 g
import { bey, faixaMm, fonte } from '../../src/content/autoria.ts';

export default bey({
  id: 'rock-capricorne-t125d',
  nome: 'Rock Capricorne T125D',
  sentido: 'direita',
  tipo: 'defesa',
  fonteTipo: fonte('fandom', 'https://beyblade.fandom.com/wiki/Rock_Capricorne_T125D', 'Type=Defense, Face Bolt Capricorn + Energy Ring Capricorn + Fusion Wheel Rock + Spin Track T125 + Performance Tip Defense, BB-60 (página do bey na Fandom, lida pela busca web em 06-10-2026: a API do MediaWiki devolveu 402)'),
  pecas: { face: 'capricorn', clearWheel: 'capricorn', metalWheel: 'rock', track: 't125', tip: 'd' },
  // aproximação: sem STL do bey montado; hR pela conta crua ponta × track (a mesma dos outros beys sem STL). Semente: o Rock Scorpio T125JB (mesma roda e
  // track), recentrada pela folga
  alturaDaRoda: faixaMm(12.35, 12.94, fonte('estimativa', 'encaixe ponta × track dos beys com STL',
    'folga crua ponta × track (a conta do tests/content/pilha-bey.test.ts) de −3,10 (Storm, hR 15,0) a −3,69 mm (Rock no 14,5 do STL; Flame −3,44 no 18,0): o hR que dá essa folga com as malhas deste bey (D × T125)')),
});
