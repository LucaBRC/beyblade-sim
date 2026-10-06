// claude---(combos-extras) Dark Leone C145B (Takara Tomy BB-44, Random Booster Vol. 3 Stardust Pegasis; Hybrid Wheel System). Sem STL do bey montado.
// Massas (as das peças em data/parts): face 1,0 (regra do dono) + Energy Ring Leone I 3,0 + Fusion Wheel Dark 31,4 + Spin Track Claw 145 3,2 + B 0,6 = 39,2 g
import { bey, faixaMm, fonte } from '../../src/content/autoria.ts';

export default bey({
  id: 'dark-leone-c145b',
  nome: 'Dark Leone C145B',
  sentido: 'direita',
  tipo: 'equilibrio',
  fonteTipo: fonte('fandom', 'https://beyblade.fandom.com/wiki/Dark_Leone_C145B', 'Type=Balance, Right-Spin, Face Bolt Leone I + Energy Ring Leone I + Fusion Wheel Dark + Spin Track C145 + Performance Tip B (página do bey na Fandom, lida pela busca web em 06-10-2026: a API do MediaWiki devolveu 402)'),
  pecas: { face: 'leone', clearWheel: 'leone', metalWheel: 'dark', track: 'c145', tip: 'b' },
  // aproximação: sem STL do bey montado; hR pela conta crua ponta × track (a mesma dos outros beys sem STL). Semente: o Dark Wolf DF145FS (mesma roda, track de
  // 145), recentrada pela folga
  alturaDaRoda: faixaMm(14.47, 15.06, fonte('estimativa', 'encaixe ponta × track dos beys com STL',
    'folga crua ponta × track (a conta do tests/content/pilha-bey.test.ts) de −3,10 (Storm, hR 15,0) a −3,69 mm (Rock no 14,5 do STL; Flame −3,44 no 18,0): o hR que dá essa folga com as malhas deste bey (B × C145)')),
});
