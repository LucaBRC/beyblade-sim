// claude---(metal-a) Counter Scorpio 145D (Takara Tomy BB-86 (Beyblade Deck Attack & Defense Set, 07/08/2010) e Hasbro B-125; Hybrid Wheel System):
// peças já no jogo, sem STL do bey montado.
// Massas (as das peças em data/parts): face 1,00 (regra do dono) + Energy Ring Scorpio 2,50 + Fusion Wheel Counter 29,20 + Spin Track 145 1,40 +
// Performance Tip D 0,70 = 34,80 g
import { bey, faixaMm, fonte } from '../../src/content/autoria.ts';

export default bey({
  id: 'counter-scorpio-145d',
  nome: 'Counter Scorpio 145D',
  sentido: 'direita',
  tipo: 'defesa',
  fonteTipo: fonte('fandom', 'https://beyblade.fandom.com/wiki/Counter_Scorpio_145D',
    'Type=Defense, Face Bolt Scorpio + Energy Ring Scorpio + Fusion Wheel Counter + Spin Track 145 + Performance Tip D (página do bey na Fandom, wikitext pela API do MediaWiki com curl em 06-10-2026)'),
  pecas: { face: 'scorpio', clearWheel: 'scorpio', metalWheel: 'counter', track: '145', tip: 'd' },
  // aproximação: sem STL do bey montado; hR pela conta crua ponta × track (a mesma dos outros beys sem STL), recentrada pela folga
  alturaDaRoda: faixaMm(14.44, 15.03, fonte('estimativa', 'encaixe ponta × track dos beys com STL',
    'folga crua ponta × track (a conta do tests/content/pilha-bey.test.ts) de −3,10 (Storm, hR 15,0) a −3,69 mm (Rock no 14,5 do STL; Flame −3,44 no 18,0): '
    + 'o hR que dá essa folga com as malhas deste bey (D × 145)')),
});
