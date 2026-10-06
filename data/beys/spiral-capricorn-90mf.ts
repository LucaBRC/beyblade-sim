// claude---(metal-c) Spiral Capricorn 90MF (Takara Tomy BB-102, Screw Capricorne 90MF, Maximum Series; Hybrid Wheel System): combo oficial que fecha
// só com peças que o jogo já tinha. Sem STL do bey montado.
// Massas (as das peças em data/parts): face 1,0 (regra do dono) + Energy Ring Capricorn 3,0 + Fusion Wheel Spiral (Screw) 34,2 + Spin Track 90 0,9 +
// Performance Tip MF (Metal Flat) 1,1 = 40,2 g
import { bey, faixaMm, fonte } from '../../src/content/autoria.ts';

export default bey({
  id: 'spiral-capricorn-90mf',
  nome: 'Spiral Capricorn 90MF',
  sentido: 'direita',
  tipo: 'ataque',
  fonteTipo: fonte('fandom', 'https://beyblade.fandom.com/wiki/Spiral_Capricorn_90MF',
    'Type=Attack, Face Bolt capricorn + Energy Ring capricorn + Fusion Wheel spiral + Spin Track 90 + Performance Tip MF (infobox da página do bey na Fandom, lida pela API do MediaWiki em 06-10-2026)'),
  pecas: { face: 'capricorn', clearWheel: 'capricorn', metalWheel: 'spiral', track: '90', tip: 'mf' },
  // aproximação: sem STL do bey montado; hR pela conta crua ponta × track (a mesma dos outros beys sem STL), recentrada pela folga
  alturaDaRoda: faixaMm(12.51, 13.10, fonte('estimativa', 'encaixe ponta × track dos beys com STL',
    'folga crua ponta × track (a conta do tests/content/pilha-bey.test.ts) de −3,10 (Storm, hR 15,0) a −3,69 mm (Rock no 14,5 do STL; Flame −3,44 no 18,0): o hR que dá essa folga com as malhas deste bey (MF × 90)')),
});
