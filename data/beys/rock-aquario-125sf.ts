// claude---(metal-c) Rock Aquario 125SF (Hasbro B-102, Pegasus Tornado Wing 2-Pack; Hybrid Wheel System): combo oficial que fecha só com peças que o
// jogo já tinha. Sem STL do bey montado.
// Massas (as das peças em data/parts): face 1,0 (regra do dono) + Energy Ring Aquario 3,3 + Fusion Wheel Rock 31,4 + Spin Track 125 1,0 + Performance
// Tip SF (Semi-Flat) 0,6 = 37,3 g
import { bey, faixaMm, fonte } from '../../src/content/autoria.ts';

export default bey({
  id: 'rock-aquario-125sf',
  nome: 'Rock Aquario 125SF',
  sentido: 'direita',
  tipo: 'equilibrio',
  fonteTipo: fonte('fandom', 'https://beyblade.fandom.com/wiki/Rock_Aquario_125SF',
    'Type=Balance, Face Bolt aquario + Energy Ring aquario + Fusion Wheel rock + Spin Track 125 + Performance Tip SF (infobox da página do bey na Fandom, lida pela API do MediaWiki em 06-10-2026)'),
  pecas: { face: 'aquario', clearWheel: 'aquario', metalWheel: 'rock', track: '125', tip: 'sf' },
  // aproximação: sem STL do bey montado; hR pela conta crua ponta × track (a mesma dos outros beys sem STL), recentrada pela folga
  alturaDaRoda: faixaMm(12.46, 13.05, fonte('estimativa', 'encaixe ponta × track dos beys com STL',
    'folga crua ponta × track (a conta do tests/content/pilha-bey.test.ts) de −3,10 (Storm, hR 15,0) a −3,69 mm (Rock no 14,5 do STL; Flame −3,44 no 18,0): o hR que dá essa folga com as malhas deste bey (SF × 125)')),
});
