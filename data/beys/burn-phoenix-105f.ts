// claude---(metal-a) Burn Phoenix 105F Blizzard Ver. (Takara Tomy, edição limitada Blizzard Ver. (box de DVD da Mani Limited, Hong Kong); Hybrid
// Wheel System): peças já no jogo, sem STL do bey montado.
// Massas (as das peças em data/parts): face 1,00 (regra do dono) + Energy Ring Fireblaze 2,90 + Fusion Wheel Burn 31,50 + Spin Track 105 1,10 +
// Performance Tip F 0,60 = 37,10 g
import { bey, faixaMm, fonte } from '../../src/content/autoria.ts';

export default bey({
  id: 'burn-phoenix-105f',
  nome: 'Burn Phoenix 105F Blizzard Ver.',
  sentido: 'direita',
  tipo: 'ataque',
  fonteTipo: fonte('fandom', 'https://beyblade.fandom.com/wiki/Burn_Phoenix_105F',
    'Type=Attack, Face Bolt Fireblaze + Energy Ring Fireblaze + Fusion Wheel Burn + Spin Track 105 + Performance Tip F (página do bey na Fandom, wikitext pela API do MediaWiki com curl em 06-10-2026)'),
  pecas: { face: 'fireblaze', clearWheel: 'fireblaze', metalWheel: 'burn', track: '105', tip: 'f' },
  // aproximação: sem STL do bey montado; hR pela conta crua ponta × track (a mesma dos outros beys sem STL), recentrada pela folga
  alturaDaRoda: faixaMm(11.41, 12.00, fonte('estimativa', 'encaixe ponta × track dos beys com STL',
    'folga crua ponta × track (a conta do tests/content/pilha-bey.test.ts) de −3,10 (Storm, hR 15,0) a −3,69 mm (Rock no 14,5 do STL; Flame −3,44 no 18,0): '
    + 'o hR que dá essa folga com as malhas deste bey (F × 105)')),
});
