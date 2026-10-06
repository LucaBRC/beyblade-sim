// claude---(metal-a) Burn Escolpio 100RF (Takara Tomy, Random Booster Vol. 6 Killer Beafowl; Hybrid Wheel System): peças já no jogo, sem STL do bey
// montado.
// Massas (as das peças em data/parts): face 1,00 (regra do dono) + Energy Ring Scorpio 2,50 + Fusion Wheel Burn 31,50 + Spin Track 100 1,00 +
// Performance Tip RF 0,80 = 36,80 g
import { bey, faixaMm, fonte } from '../../src/content/autoria.ts';

export default bey({
  id: 'burn-escolpio-100rf',
  nome: 'Burn Escolpio 100RF',
  sentido: 'direita',
  tipo: 'equilibrio',
  fonteTipo: fonte('fandom', 'https://beyblade.fandom.com/wiki/Burn_Escolpio_100RF',
    'Type=Balance, Face Bolt Escolpio + Energy Ring Escolpio + Fusion Wheel Burn + Spin Track 100 + Performance Tip RF (página do bey na Fandom, wikitext pela API do MediaWiki com curl em 06-10-2026)'),
  pecas: { face: 'scorpio', clearWheel: 'scorpio', metalWheel: 'burn', track: '100', tip: 'rf' },
  // aproximação: sem STL do bey montado; hR pela conta crua ponta × track (a mesma dos outros beys sem STL), recentrada pela folga
  alturaDaRoda: faixaMm(12.91, 13.50, fonte('estimativa', 'encaixe ponta × track dos beys com STL',
    'folga crua ponta × track (a conta do tests/content/pilha-bey.test.ts) de −3,10 (Storm, hR 15,0) a −3,69 mm (Rock no 14,5 do STL; Flame −3,44 no 18,0): '
    + 'o hR que dá essa folga com as malhas deste bey (RF × 100)')),
});
