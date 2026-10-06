// claude---(metal-a) Earth Wolf 105WD (Hasbro B-108 (Dragon Bite Strike 2-Pack, relançado em 2011); Hybrid Wheel System): peças já no jogo, sem STL
// do bey montado.
// Massas (as das peças em data/parts): face 1,00 (regra do dono) + Energy Ring Wolf 3,10 + Fusion Wheel Earth 30,80 + Spin Track 105 1,10 +
// Performance Tip WD 0,80 = 36,80 g
// aproximação: o infobox da Fandom deixa o sentido em branco; 'direita' é inferido (todas as peças do combo são de giro à direita, Hybrid Wheel System).
import { bey, faixaMm, fonte } from '../../src/content/autoria.ts';

export default bey({
  id: 'earth-wolf-105wd',
  nome: 'Earth Wolf 105WD',
  sentido: 'direita',
  tipo: 'equilibrio',
  fonteTipo: fonte('fandom', 'https://beyblade.fandom.com/wiki/Earth_Wolf_105WD',
    'Type=Balance, Face Bolt Wolf + Energy Ring Wolf + Fusion Wheel Earth + Spin Track 105 + Performance Tip WD (página do bey na Fandom, wikitext pela API do MediaWiki com curl em 06-10-2026)'),
  pecas: { face: 'wolf', clearWheel: 'wolf', metalWheel: 'earth', track: '105', tip: 'wd' },
  // aproximação: sem STL do bey montado; hR pela conta crua ponta × track (a mesma dos outros beys sem STL), recentrada pela folga
  alturaDaRoda: faixaMm(10.96, 11.55, fonte('estimativa', 'encaixe ponta × track dos beys com STL',
    'folga crua ponta × track (a conta do tests/content/pilha-bey.test.ts) de −3,10 (Storm, hR 15,0) a −3,69 mm (Rock no 14,5 do STL; Flame −3,44 no 18,0): '
    + 'o hR que dá essa folga com as malhas deste bey (WD × 105)')),
});
