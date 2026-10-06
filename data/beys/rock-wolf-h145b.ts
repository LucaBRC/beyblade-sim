// claude---(combos-extras) Rock Wolf H145B (Takara Tomy BB-44, Random Booster Vol. 3 Stardust Pegasis; Hybrid Wheel System). Sem STL do bey montado.
// Massas (as das peças em data/parts): face 1,0 (regra do dono) + Energy Ring Wolf 3,1 + Fusion Wheel Rock 31,4 + Spin Track Horn 145 4,0 + B 0,6 = 40,1 g
import { bey, faixaMm, fonte } from '../../src/content/autoria.ts';

export default bey({
  id: 'rock-wolf-h145b',
  nome: 'Rock Wolf H145B',
  sentido: 'direita',
  tipo: 'defesa',
  fonteTipo: fonte('fandom', 'https://beyblade.fandom.com/wiki/Rock_Wolf_H145B', 'Type=Defense, Face Bolt Wolf + Energy Ring Wolf + Fusion Wheel Rock + Spin Track H145 + Performance Tip B (página do bey na Fandom, lida pela busca web em 06-10-2026: a API do MediaWiki devolveu 402)'),
  pecas: { face: 'wolf', clearWheel: 'wolf', metalWheel: 'rock', track: 'h145', tip: 'b' },
  // aproximação: sem STL do bey montado; hR pela conta crua ponta × track (a mesma dos outros beys sem STL). Semente: o Rock Aries ED145B (mesma roda e ponta,
  // track de 145), recentrada pela folga
  alturaDaRoda: faixaMm(14.39, 14.98, fonte('estimativa', 'encaixe ponta × track dos beys com STL',
    'folga crua ponta × track (a conta do tests/content/pilha-bey.test.ts) de −3,10 (Storm, hR 15,0) a −3,69 mm (Rock no 14,5 do STL; Flame −3,44 no 18,0): o hR que dá essa folga com as malhas deste bey (B × H145)')),
});
