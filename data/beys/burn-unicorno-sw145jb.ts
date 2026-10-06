// claude---(combos-extras) Burn Unicorno SW145JB (Takara Tomy BB-82, Random Booster Vol. 5 Grand Ketos; Hybrid Wheel System). O Unicorno é o Striker I do Ray
// Unicorno. Sem STL do bey montado.
// Massas (as das peças em data/parts): face 1,0 (regra do dono) + Energy Ring Unicorno 2,7 + Fusion Wheel Burn 31,5 + Spin Track Switch 145 4,2 + JB 0,6 = 40,0
// g
import { bey, faixaMm, fonte } from '../../src/content/autoria.ts';

export default bey({
  id: 'burn-unicorno-sw145jb',
  nome: 'Burn Unicorno SW145JB',
  sentido: 'direita',
  tipo: 'equilibrio',
  fonteTipo: fonte('fandom', 'https://beyblade.fandom.com/wiki/Burn_Unicorno_SW145JB', 'Type=Balance, Right-Spin, Face Bolt Striker (Unicorno) + Energy Ring Striker + Fusion Wheel Burn + Spin Track SW145 + Performance Tip Jog Ball (página do bey na Fandom, lida pela busca web em 06-10-2026: a API do MediaWiki devolveu 402)'),
  pecas: { face: 'unicorno', clearWheel: 'unicorno', metalWheel: 'burn', track: 'sw145', tip: 'jb' },
  // aproximação: sem STL do bey montado; hR pela conta crua ponta × track (a mesma dos outros beys sem STL). Semente: o Burn Fireblaze 135MS (mesma roda, ~3,2
  // mm acima do track) sobre o SW145, recentrada pela folga
  alturaDaRoda: faixaMm(15.07, 15.66, fonte('estimativa', 'encaixe ponta × track dos beys com STL',
    'folga crua ponta × track (a conta do tests/content/pilha-bey.test.ts) de −3,10 (Storm, hR 15,0) a −3,69 mm (Rock no 14,5 do STL; Flame −3,44 no 18,0): o hR que dá essa folga com as malhas deste bey (JB × SW145)')),
});
