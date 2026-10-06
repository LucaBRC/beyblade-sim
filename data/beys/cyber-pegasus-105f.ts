// claude---(combos-extras) Cyber Pegasus 105F (Hasbro; Hybrid Wheel System): a Fusion Wheel Cyber (leva-thingiverse, STL do Thingiverse) com as peças do Storm
// Pegasus: Face Bolt e Energy Ring Pegasus I, track 105 e ponta F.
// Massas (as das peças em data/parts): face 1,0 (regra do dono) + Energy Ring Pegasus I 2,9 + Fusion Wheel Cyber 29,46 + Spin Track 105 1,1 + F 0,6 = 35,06 g
import { bey, faixaMm, fonte } from '../../src/content/autoria.ts';

export default bey({
  id: 'cyber-pegasus-105f',
  nome: 'Cyber Pegasus 105F',
  sentido: 'direita',
  tipo: 'ataque',
  fonteTipo: fonte('fandom', 'https://beyblade.fandom.com/wiki/Cyber_Pegasus_105F', 'Type=Attack, Hybrid Wheel System, Face Bolt Pegasus I + Energy Ring Pegasus I + Fusion Wheel Cyber + Spin Track 105 + Performance Tip F (página do bey na Fandom, lida pela busca web em 06-10-2026: a API do MediaWiki devolveu 402)'),
  pecas: { face: 'pegasus', clearWheel: 'pegasus', metalWheel: 'cyber', track: '105', tip: 'f' },
  // aproximação: sem STL do bey montado; hR pela conta crua ponta × track (a mesma dos outros beys sem STL). Semente: o Cyclone Herculeo 105F (mesmo 105 + F),
  // recentrada pela folga
  alturaDaRoda: faixaMm(14.54, 15.13, fonte('estimativa', 'encaixe ponta × track dos beys com STL',
    'folga crua ponta × track (a conta do tests/content/pilha-bey.test.ts) de −3,10 (Storm, hR 15,0) a −3,69 mm (Rock no 14,5 do STL; Flame −3,44 no 18,0): o hR que dá essa folga com as malhas deste bey (F × 105)')),
});
