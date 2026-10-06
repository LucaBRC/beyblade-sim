// claude---(metal-a) Burn Phoenix 90WF Blizzard Ver. (Takara Tomy, edição limitada Blizzard Ver. (exclusivo de eventos da WBBA); Hybrid Wheel
// System): peças já no jogo, sem STL do bey montado.
// Massas (as das peças em data/parts): face 1,00 (regra do dono) + Energy Ring Fireblaze 2,90 + Fusion Wheel Burn 31,50 + Spin Track 90 0,90 +
// Performance Tip WF 0,60 = 36,90 g
import { bey, faixaMm, fonte } from '../../src/content/autoria.ts';

export default bey({
  id: 'burn-phoenix-90wf',
  nome: 'Burn Phoenix 90WF Blizzard Ver.',
  sentido: 'direita',
  tipo: 'ataque',
  fonteTipo: fonte('fandom', 'https://beyblade.fandom.com/wiki/Burn_Phoenix_90WF',
    'Type=Attack, Face Bolt Fireblaze + Energy Ring Fireblaze + Fusion Wheel Burn + Spin Track 90 + Performance Tip WF (página do bey na Fandom, wikitext pela API do MediaWiki com curl em 06-10-2026)'),
  pecas: { face: 'fireblaze', clearWheel: 'fireblaze', metalWheel: 'burn', track: '90', tip: 'wf' },
  // aproximação: sem STL do bey montado; hR pela conta crua ponta × track (a mesma dos outros beys sem STL), recentrada pela folga
  alturaDaRoda: faixaMm(9.93, 10.52, fonte('estimativa', 'encaixe ponta × track dos beys com STL',
    'folga crua ponta × track (a conta do tests/content/pilha-bey.test.ts) de −3,10 (Storm, hR 15,0) a −3,69 mm (Rock no 14,5 do STL; Flame −3,44 no 18,0): '
    + 'o hR que dá essa folga com as malhas deste bey (WF × 90)')),
});
