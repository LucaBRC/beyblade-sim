// claude---(metal-a) Dark Capricorne 105RF (Takara Tomy BB-56 (Hybrid Wheel Custom Set Attack & Balance Type); Hybrid Wheel System): peças já no
// jogo, sem STL do bey montado.
// Massas (as das peças em data/parts): face 1,00 (regra do dono) + Energy Ring Capricorn 3,00 + Fusion Wheel Dark 31,40 + Spin Track 105 1,10 +
// Performance Tip RF 0,80 = 37,30 g
import { bey, faixaMm, fonte } from '../../src/content/autoria.ts';

export default bey({
  id: 'dark-capricorne-105rf',
  nome: 'Dark Capricorne 105RF',
  sentido: 'direita',
  tipo: 'ataque',
  fonteTipo: fonte('fandom', 'https://beyblade.fandom.com/wiki/Dark_Capricorne_105RF',
    'Type=Attack, Face Bolt Capricorne + Energy Ring Capricorne + Fusion Wheel Dark + Spin Track 105 + Performance Tip RF (página do bey na Fandom, wikitext pela API do MediaWiki com curl em 06-10-2026)'),
  pecas: { face: 'capricorn', clearWheel: 'capricorn', metalWheel: 'dark', track: '105', tip: 'rf' },
  // aproximação: sem STL do bey montado; hR pela conta crua ponta × track (a mesma dos outros beys sem STL), recentrada pela folga
  alturaDaRoda: faixaMm(12.41, 13.00, fonte('estimativa', 'encaixe ponta × track dos beys com STL',
    'folga crua ponta × track (a conta do tests/content/pilha-bey.test.ts) de −3,10 (Storm, hR 15,0) a −3,69 mm (Rock no 14,5 do STL; Flame −3,44 no 18,0): '
    + 'o hR que dá essa folga com as malhas deste bey (RF × 105)')),
});
