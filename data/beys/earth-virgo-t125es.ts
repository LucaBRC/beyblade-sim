// claude---(metal-a) Earth Virgo T125ES (Takara Tomy, Beyblade Deck Entry Set; Hybrid Wheel System): peças já no jogo, sem STL do bey montado.
// Massas (as das peças em data/parts): face 1,00 (regra do dono) + Energy Ring Virgo 2,80 + Fusion Wheel Earth 30,80 + Spin Track Tornado 125 1,70 +
// Performance Tip ES 1,00 = 37,30 g
import { bey, faixaMm, fonte } from '../../src/content/autoria.ts';

export default bey({
  id: 'earth-virgo-t125es',
  nome: 'Earth Virgo T125ES',
  sentido: 'direita',
  tipo: 'stamina',
  fonteTipo: fonte('fandom', 'https://beyblade.fandom.com/wiki/Earth_Virgo_T125ES',
    'Type=Stamina, Face Bolt Virgo + Energy Ring Virgo + Fusion Wheel Earth + Spin Track T125 + Performance Tip ES (página do bey na Fandom, wikitext pela API do MediaWiki com curl em 06-10-2026)'),
  pecas: { face: 'virgo', clearWheel: 'virgo', metalWheel: 'earth', track: 't125', tip: 'es' },
  // aproximação: sem STL do bey montado; hR pela conta crua ponta × track (a mesma dos outros beys sem STL), recentrada pela folga
  alturaDaRoda: faixaMm(14.81, 15.40, fonte('estimativa', 'encaixe ponta × track dos beys com STL',
    'folga crua ponta × track (a conta do tests/content/pilha-bey.test.ts) de −3,10 (Storm, hR 15,0) a −3,69 mm (Rock no 14,5 do STL; Flame −3,44 no 18,0): '
    + 'o hR que dá essa folga com as malhas deste bey (ES × T125)')),
});
