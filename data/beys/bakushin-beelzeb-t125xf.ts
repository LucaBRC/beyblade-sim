// claude---(metal-a) Bakushin Beelzeb T125XF (Takara Tomy BB-123, Random Booster Vol. 9 Fusion Hades, 28/12/2011; Hybrid Wheel System): peças já no
// jogo, sem STL do bey montado.
// Massas (as das peças em data/parts): face 1,00 (regra do dono) + Energy Ring Beelzeb 3,00 + Fusion Wheel Bakushin 32,30 + Spin Track Tornado 125
// 1,70 + Performance Tip XF 0,68 = 38,68 g
import { bey, faixaMm, fonte } from '../../src/content/autoria.ts';

export default bey({
  id: 'bakushin-beelzeb-t125xf',
  nome: 'Bakushin Beelzeb T125XF',
  sentido: 'direita',
  tipo: 'ataque',
  fonteTipo: fonte('fandom', 'https://beyblade.fandom.com/wiki/Bakushin_Beelzeb_T125XF',
    'Type=Attack, Face Bolt Beelzeb + Energy Ring Beelzeb + Fusion Wheel Bakushin + Spin Track T125 + Performance Tip XF (página do bey na Fandom, wikitext pela API do MediaWiki com curl em 06-10-2026)'),
  pecas: { face: 'beelzeb', clearWheel: 'beelzeb', metalWheel: 'bakushin', track: 't125', tip: 'xf' },
  // aproximação: sem STL do bey montado; hR pela conta crua ponta × track (a mesma dos outros beys sem STL), recentrada pela folga
  alturaDaRoda: faixaMm(12.73, 13.32, fonte('estimativa', 'encaixe ponta × track dos beys com STL',
    'folga crua ponta × track (a conta do tests/content/pilha-bey.test.ts) de −3,10 (Storm, hR 15,0) a −3,69 mm (Rock no 14,5 do STL; Flame −3,44 no 18,0): '
    + 'o hR que dá essa folga com as malhas deste bey (XF × T125)')),
});
