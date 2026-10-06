// claude---(metal-c) Storm Phoenix 130B (Takara Tomy BB-82, Random Booster Vol. 5 Grand Ketos; Hybrid Wheel System): combo oficial que fecha só com
// peças que o jogo já tinha. Sem STL do bey montado.
// Massas (as das peças em data/parts): face 1,0 (regra do dono) + Energy Ring Fireblaze 2,9 + Fusion Wheel Storm 30,4 + Spin Track 130 1,3 +
// Performance Tip B (Ball) 0,6 = 36,2 g
import { bey, faixaMm, fonte } from '../../src/content/autoria.ts';

export default bey({
  id: 'storm-phoenix-130b',
  nome: 'Storm Phoenix 130B',
  sentido: 'direita',
  tipo: 'equilibrio',
  fonteTipo: fonte('fandom', 'https://beyblade.fandom.com/wiki/Storm_Phoenix_130B',
    'Type=Balance, Face Bolt fireblaze + Energy Ring fireblaze + Fusion Wheel storm + Spin Track 130 + Performance Tip B (infobox da página do bey na Fandom, lida pela API do MediaWiki em 06-10-2026)'),
  pecas: { face: 'fireblaze', clearWheel: 'fireblaze', metalWheel: 'storm', track: '130', tip: 'b' },
  // aproximação: sem STL do bey montado; hR pela conta crua ponta × track (a mesma dos outros beys sem STL), recentrada pela folga
  alturaDaRoda: faixaMm(15.22, 15.81, fonte('estimativa', 'encaixe ponta × track dos beys com STL',
    'folga crua ponta × track (a conta do tests/content/pilha-bey.test.ts) de −3,10 (Storm, hR 15,0) a −3,69 mm (Rock no 14,5 do STL; Flame −3,44 no 18,0): o hR que dá essa folga com as malhas deste bey (B × 130)')),
});
