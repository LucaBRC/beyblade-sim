// claude---(metal-c) Rock Gasher DF145WB (Hasbro B-107, Lightning Screwdriver 2-Pack; Hybrid Wheel System): combo oficial que fecha só com peças que
// o jogo já tinha. Sem STL do bey montado.
// Massas (as das peças em data/parts): face 1,0 (regra do dono) + Energy Ring Gasher 3,1 + Fusion Wheel Rock 31,4 + Spin Track Down Force 145 1,7 +
// Performance Tip WB (Wide Ball) 0,6 = 37,8 g
import { bey, faixaMm, fonte } from '../../src/content/autoria.ts';

export default bey({
  id: 'rock-gasher-df145wb',
  nome: 'Rock Gasher DF145WB',
  sentido: 'direita',
  tipo: 'defesa',
  fonteTipo: fonte('fandom', 'https://beyblade.fandom.com/wiki/Rock_Gasher_DF145WB',
    'Type=Defense, Face Bolt gasher + Energy Ring gasher + Fusion Wheel rock + Spin Track DF145 + Performance Tip WB (infobox da página do bey na Fandom, lida pela API do MediaWiki em 06-10-2026)'),
  pecas: { face: 'gasher', clearWheel: 'gasher', metalWheel: 'rock', track: 'df145', tip: 'wb' },
  // aproximação: sem STL do bey montado; hR pela conta crua ponta × track (a mesma dos outros beys sem STL), recentrada pela folga
  alturaDaRoda: faixaMm(14.56, 15.15, fonte('estimativa', 'encaixe ponta × track dos beys com STL',
    'folga crua ponta × track (a conta do tests/content/pilha-bey.test.ts) de −3,10 (Storm, hR 15,0) a −3,69 mm (Rock no 14,5 do STL; Flame −3,44 no 18,0): o hR que dá essa folga com as malhas deste bey (WB × DF145)')),
});
