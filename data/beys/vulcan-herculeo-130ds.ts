// claude---(metal-c) Vulcan Herculeo 130DS (Takara Tomy, Random Booster Vol. 7 Beat Lynx; Hybrid Wheel System): combo oficial que fecha só com peças
// que o jogo já tinha. Sem STL do bey montado.
// Massas (as das peças em data/parts): face 1,0 (regra do dono) + Energy Ring Herculeo 2,8 + Fusion Wheel Vulcan 33,1 + Spin Track 130 1,3 +
// Performance Tip DS (Defense Sharp / Defense Spike) 0,7 = 38,9 g
import { bey, faixaMm, fonte } from '../../src/content/autoria.ts';

export default bey({
  id: 'vulcan-herculeo-130ds',
  nome: 'Vulcan Herculeo 130DS',
  sentido: 'direita',
  tipo: 'defesa',
  fonteTipo: fonte('fandom', 'https://beyblade.fandom.com/wiki/Vulcan_Herculeo_130DS',
    'Type=Defense, Face Bolt herculeo + Energy Ring herculeo + Fusion Wheel vulcan + Spin Track 130 + Performance Tip DS (infobox da página do bey na Fandom, lida pela API do MediaWiki em 06-10-2026)'),
  pecas: { face: 'herculeo', clearWheel: 'herculeo', metalWheel: 'vulcan', track: '130', tip: 'ds' },
  // aproximação: sem STL do bey montado; hR pela conta crua ponta × track (a mesma dos outros beys sem STL), recentrada pela folga
  alturaDaRoda: faixaMm(13.64, 14.23, fonte('estimativa', 'encaixe ponta × track dos beys com STL',
    'folga crua ponta × track (a conta do tests/content/pilha-bey.test.ts) de −3,10 (Storm, hR 15,0) a −3,69 mm (Rock no 14,5 do STL; Flame −3,44 no 18,0): o hR que dá essa folga com as malhas deste bey (DS × 130)')),
});
