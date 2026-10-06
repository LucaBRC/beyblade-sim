// claude---(metal-c) Storm L-Drago WD145B (Takara Tomy, Crystal Wolf Version, edição limitada, brinde de DVD da Mani Limited (Hong Kong); Hybrid
// Wheel System): combo oficial que fecha só com peças que o jogo já tinha. Sem STL do bey montado.
// Massas (as das peças em data/parts): face 1,0 (regra do dono) + Energy Ring Wolf 3,1 + Fusion Wheel Storm 30,4 + Spin Track Wide Defense 145 3,6 +
// Performance Tip B (Ball) 0,6 = 38,7 g
import { bey, faixaMm, fonte } from '../../src/content/autoria.ts';

export default bey({
  id: 'storm-l-drago-wd145b',
  nome: 'Storm L-Drago WD145B',
  sentido: 'direita',
  tipo: 'ataque',
  fonteTipo: fonte('fandom', 'https://beyblade.fandom.com/wiki/Storm_L-Drago_WD145B',
    'Type=Attack, Face Bolt l-drago-i + Energy Ring wolf + Fusion Wheel storm + Spin Track WD145 + Performance Tip B (infobox da página do bey na Fandom, lida pela API do MediaWiki em 06-10-2026)'),
  pecas: { face: 'l-drago-i', clearWheel: 'wolf', metalWheel: 'storm', track: 'wd145', tip: 'b' },
  // aproximação: sem STL do bey montado; hR pela conta crua ponta × track (a mesma dos outros beys sem STL), recentrada pela folga
  alturaDaRoda: faixaMm(16.30, 16.89, fonte('estimativa', 'encaixe ponta × track dos beys com STL',
    'folga crua ponta × track (a conta do tests/content/pilha-bey.test.ts) de −3,10 (Storm, hR 15,0) a −3,69 mm (Rock no 14,5 do STL; Flame −3,44 no 18,0): o hR que dá essa folga com as malhas deste bey (B × WD145)')),
});
