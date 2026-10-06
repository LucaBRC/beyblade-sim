// claude---(metal-a) Burn Wolf SW145WD (Hasbro B-118 (Takara: Space Edition Wolf); Hybrid Wheel System): peças já no jogo, sem STL do bey montado.
// Massas (as das peças em data/parts): face 1,00 (regra do dono) + Energy Ring Wolf 3,10 + Fusion Wheel Burn 31,50 + Spin Track Switch 145 4,20 +
// Performance Tip WD 0,80 = 40,60 g
import { bey, faixaMm, fonte } from '../../src/content/autoria.ts';

export default bey({
  id: 'burn-wolf-sw145wd',
  nome: 'Burn Wolf SW145WD',
  sentido: 'direita',
  tipo: 'equilibrio',
  fonteTipo: fonte('fandom', 'https://beyblade.fandom.com/wiki/Burn_Wolf_SW145WD',
    'Type=Balance, Face Bolt Wolf + Energy Ring Wolf + Fusion Wheel Burn + Spin Track SW145 + Performance Tip WD (página do bey na Fandom, wikitext pela API do MediaWiki com curl em 06-10-2026)'),
  pecas: { face: 'wolf', clearWheel: 'wolf', metalWheel: 'burn', track: 'sw145', tip: 'wd' },
  // aproximação: sem STL do bey montado; hR pela conta crua ponta × track (a mesma dos outros beys sem STL), recentrada pela folga
  alturaDaRoda: faixaMm(15.43, 16.02, fonte('estimativa', 'encaixe ponta × track dos beys com STL',
    'folga crua ponta × track (a conta do tests/content/pilha-bey.test.ts) de −3,10 (Storm, hR 15,0) a −3,69 mm (Rock no 14,5 do STL; Flame −3,44 no 18,0): '
    + 'o hR que dá essa folga com as malhas deste bey (WD × SW145)')),
});
