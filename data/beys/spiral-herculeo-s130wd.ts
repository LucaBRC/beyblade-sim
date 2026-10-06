// claude---(metal-c) Spiral Herculeo S130WD (Hasbro B-126, Ambush Attack 2-Pack; Hybrid Wheel System): combo oficial que fecha só com peças que o
// jogo já tinha. Sem STL do bey montado.
// Massas (as das peças em data/parts): face 1,0 (regra do dono) + Energy Ring Herculeo 2,8 + Fusion Wheel Spiral (Screw) 34,2 + Spin Track Shield 130
// 3,3 + Performance Tip WD (Wide Defense) 0,8 = 42,1 g
import { bey, faixaMm, fonte } from '../../src/content/autoria.ts';

export default bey({
  id: 'spiral-herculeo-s130wd',
  nome: 'Spiral Herculeo S130WD',
  sentido: 'direita',
  tipo: 'equilibrio',
  fonteTipo: fonte('fandom', 'https://beyblade.fandom.com/wiki/Spiral_Herculeo_S130WD',
    'Type=Balance, Face Bolt herculeo + Energy Ring herculeo + Fusion Wheel spiral + Spin Track S130 + Performance Tip WD (infobox da página do bey na Fandom, lida pela API do MediaWiki em 06-10-2026)'),
  pecas: { face: 'herculeo', clearWheel: 'herculeo', metalWheel: 'spiral', track: 's130', tip: 'wd' },
  // aproximação: sem STL do bey montado; hR pela conta crua ponta × track (a mesma dos outros beys sem STL), recentrada pela folga
  alturaDaRoda: faixaMm(14.61, 15.20, fonte('estimativa', 'encaixe ponta × track dos beys com STL',
    'folga crua ponta × track (a conta do tests/content/pilha-bey.test.ts) de −3,10 (Storm, hR 15,0) a −3,69 mm (Rock no 14,5 do STL; Flame −3,44 no 18,0): o hR que dá essa folga com as malhas deste bey (WD × S130)')),
});
