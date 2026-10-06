// claude---(metal-a) Cyber Aquario 105RF (Takara Tomy BB-86 (Beyblade Deck Attack & Defense Set, 07/08/2010) e Hasbro B-124; Hybrid Wheel System):
// peças já no jogo, sem STL do bey montado.
// Massas (as das peças em data/parts): face 1,00 (regra do dono) + Energy Ring Aquario 3,30 + Fusion Wheel Cyber 29,46 + Spin Track 105 1,10 +
// Performance Tip RF 0,80 = 35,66 g
import { bey, faixaMm, fonte } from '../../src/content/autoria.ts';

export default bey({
  id: 'cyber-aquario-105rf',
  nome: 'Cyber Aquario 105RF',
  sentido: 'direita',
  tipo: 'ataque',
  fonteTipo: fonte('fandom', 'https://beyblade.fandom.com/wiki/Cyber_Aquario_105RF',
    'Type=Attack, Face Bolt Aquario + Energy Ring Aquario + Fusion Wheel Cyber + Spin Track 105 + Performance Tip RF (página do bey na Fandom, wikitext pela API do MediaWiki com curl em 06-10-2026)'),
  pecas: { face: 'aquario', clearWheel: 'aquario', metalWheel: 'cyber', track: '105', tip: 'rf' },
  // aproximação: sem STL do bey montado; hR pela conta crua ponta × track (a mesma dos outros beys sem STL), recentrada pela folga
  alturaDaRoda: faixaMm(16.55, 17.14, fonte('estimativa', 'encaixe ponta × track dos beys com STL',
    'folga crua ponta × track (a conta do tests/content/pilha-bey.test.ts) de −3,10 (Storm, hR 15,0) a −3,69 mm (Rock no 14,5 do STL; Flame −3,44 no 18,0): '
    + 'o hR que dá essa folga com as malhas deste bey (RF × 105)')),
});
