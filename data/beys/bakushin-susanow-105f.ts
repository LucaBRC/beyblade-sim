// claude---(metal-a) Bakushin Susanow 105F (Hasbro, edição limitada (Walmart Collector's Edition do jogo Metal Fusion, 09/11/2010); Hybrid Wheel
// System): peças já no jogo, sem STL do bey montado.
// Massas (as das peças em data/parts): face 1,00 (regra do dono) + Energy Ring Susanow 3,30 + Fusion Wheel Bakushin 32,30 + Spin Track 105 1,10 +
// Performance Tip F 0,60 = 38,30 g
import { bey, faixaMm, fonte } from '../../src/content/autoria.ts';

export default bey({
  id: 'bakushin-susanow-105f',
  nome: 'Bakushin Susanow 105F',
  sentido: 'direita',
  tipo: 'ataque',
  fonteTipo: fonte('fandom', 'https://beyblade.fandom.com/wiki/Bakushin_Susanow_105F',
    'Type=Attack, Face Bolt Susanow + Energy Ring Susanow + Fusion Wheel Bakushin + Spin Track 105 + Performance Tip F (página do bey na Fandom, wikitext pela API do MediaWiki com curl em 06-10-2026)'),
  pecas: { face: 'susanow', clearWheel: 'susanow', metalWheel: 'bakushin', track: '105', tip: 'f' },
  // aproximação: sem STL do bey montado; hR pela conta crua ponta × track (a mesma dos outros beys sem STL), recentrada pela folga
  alturaDaRoda: faixaMm(10.46, 11.05, fonte('estimativa', 'encaixe ponta × track dos beys com STL',
    'folga crua ponta × track (a conta do tests/content/pilha-bey.test.ts) de −3,10 (Storm, hR 15,0) a −3,69 mm (Rock no 14,5 do STL; Flame −3,44 no 18,0): '
    + 'o hR que dá essa folga com as malhas deste bey (F × 105)')),
});
