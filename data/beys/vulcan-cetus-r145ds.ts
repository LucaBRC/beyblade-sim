// claude---(metal-c) Vulcan Cetus R145DS (Hasbro B-143, Keel Crusher 2-Pack; Hybrid Wheel System): combo oficial que fecha só com peças que o jogo já
// tinha. Sem STL do bey montado.
// Massas (as das peças em data/parts): face 1,0 (regra do dono) + Energy Ring Cetus 2,5 + Fusion Wheel Vulcan 33,1 + Spin Track Rubber 145 4,7 +
// Performance Tip DS (Defense Sharp / Defense Spike) 0,7 = 42,0 g
import { bey, faixaMm, fonte } from '../../src/content/autoria.ts';

export default bey({
  id: 'vulcan-cetus-r145ds',
  nome: 'Vulcan Cetus R145DS',
  sentido: 'direita',
  tipo: 'defesa',
  fonteTipo: fonte('fandom', 'https://beyblade.fandom.com/wiki/Vulcan_Cetus_R145DS',
    'Type=Defense, Face Bolt cetus + Energy Ring cetus + Fusion Wheel vulcan + Spin Track R145 + Performance Tip DS (infobox da página do bey na Fandom, lida pela API do MediaWiki em 06-10-2026)'),
  pecas: { face: 'cetus', clearWheel: 'cetus', metalWheel: 'vulcan', track: 'r145', tip: 'ds' },
  // aproximação: sem STL do bey montado; hR pela conta crua ponta × track (a mesma dos outros beys sem STL), recentrada pela folga
  alturaDaRoda: faixaMm(14.72, 15.31, fonte('estimativa', 'encaixe ponta × track dos beys com STL',
    'folga crua ponta × track (a conta do tests/content/pilha-bey.test.ts) de −3,10 (Storm, hR 15,0) a −3,69 mm (Rock no 14,5 do STL; Flame −3,44 no 18,0): o hR que dá essa folga com as malhas deste bey (DS × R145)')),
});
