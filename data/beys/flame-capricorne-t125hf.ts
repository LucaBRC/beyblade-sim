// claude---(combos-extras) Flame Capricorne T125HF (Takara Tomy BB-60, Random Booster Vol. 4 Mirage Virgo; Hybrid Wheel System). Sem STL do bey montado.
// Massas (as das peças em data/parts): face 1,0 (regra do dono) + Energy Ring Capricorn 3,0 + Fusion Wheel Flame 32,5 + Spin Track Tornado 125 1,7 + HF 0,6 =
// 38,8 g
import { bey, faixaMm, fonte } from '../../src/content/autoria.ts';

export default bey({
  id: 'flame-capricorne-t125hf',
  nome: 'Flame Capricorne T125HF',
  sentido: 'direita',
  tipo: 'equilibrio',
  fonteTipo: fonte('fandom', 'https://beyblade.fandom.com/wiki/Flame_Capricorne_T125HF', 'Type=Balance, Right-Spin, Face Bolt Capricorne + Energy Ring Capricorne + Fusion Wheel Flame + Spin Track T125 + Performance Tip HF (página do bey na Fandom, lida pela busca web em 06-10-2026: a API do MediaWiki devolveu 402)'),
  pecas: { face: 'capricorn', clearWheel: 'capricorn', metalWheel: 'flame', track: 't125', tip: 'hf' },
  // aproximação: sem STL do bey montado; hR pela conta crua ponta × track (a mesma dos outros beys sem STL). Semente: o Flame Libra T125ES (mesma roda e track,
  // STL de 18,0), recentrada pela folga
  alturaDaRoda: faixaMm(15.57, 16.16, fonte('estimativa', 'encaixe ponta × track dos beys com STL',
    'folga crua ponta × track (a conta do tests/content/pilha-bey.test.ts) de −3,10 (Storm, hR 15,0) a −3,69 mm (Rock no 14,5 do STL; Flame −3,44 no 18,0): o hR que dá essa folga com as malhas deste bey (HF × T125)')),
});
