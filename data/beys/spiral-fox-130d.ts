// claude---(metal-c) Spiral Fox 130D (Hasbro B-136, Metal Fury Destroyer Dome Set; Hybrid Wheel System): combo oficial que fecha só com peças que o
// jogo já tinha. Sem STL do bey montado.
// Massas (as das peças em data/parts): face 1,0 (regra do dono) + Energy Ring Fox 3,1 + Fusion Wheel Spiral (Screw) 34,2 + Spin Track 130 1,3 +
// Performance Tip D (Defense) 0,7 = 40,3 g
import { bey, faixaMm, fonte } from '../../src/content/autoria.ts';

export default bey({
  id: 'spiral-fox-130d',
  nome: 'Spiral Fox 130D',
  sentido: 'direita',
  tipo: 'equilibrio',
  fonteTipo: fonte('fandom', 'https://beyblade.fandom.com/wiki/Spiral_Fox_130D',
    'Type=Balance, Face Bolt fox + Energy Ring fox + Fusion Wheel spiral + Spin Track 130 + Performance Tip D (infobox da página do bey na Fandom, lida pela API do MediaWiki em 06-10-2026)'),
  pecas: { face: 'fox', clearWheel: 'fox', metalWheel: 'spiral', track: '130', tip: 'd' },
  // aproximação: sem STL do bey montado; hR pela conta crua ponta × track (a mesma dos outros beys sem STL), recentrada pela folga
  alturaDaRoda: faixaMm(14.83, 15.42, fonte('estimativa', 'encaixe ponta × track dos beys com STL',
    'folga crua ponta × track (a conta do tests/content/pilha-bey.test.ts) de −3,10 (Storm, hR 15,0) a −3,69 mm (Rock no 14,5 do STL; Flame −3,44 no 18,0): o hR que dá essa folga com as malhas deste bey (D × 130)')),
});
