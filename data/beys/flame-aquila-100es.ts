// claude---(combos-extras) Flame Aquila 100ES (Takara Tomy BB-60, Random Booster Vol. 4 Mirage Virgo; Hybrid Wheel System). A Aquila é a águia: face e anel do
// jogo são os do Earth Eagle. Sem STL do bey montado.
// Massas (as das peças em data/parts): face 1,0 (regra do dono) + Energy Ring Aquila (Eagle) 2,9 + Fusion Wheel Flame 32,5 + Spin Track 100 1,0 + ES 1,0 = 38,4
// g
import { bey, faixaMm, fonte } from '../../src/content/autoria.ts';

export default bey({
  id: 'flame-aquila-100es',
  nome: 'Flame Aquila 100ES',
  sentido: 'direita',
  tipo: 'stamina',
  fonteTipo: fonte('fandom', 'https://beyblade.fandom.com/wiki/Flame_Aquila_100ES', 'Type=Stamina, Face Bolt Aquila + Energy Ring Aquila (Eagle) + Fusion Wheel Flame + Spin Track 100 + Performance Tip ES (página do bey na Fandom, lida pela busca web em 06-10-2026: a API do MediaWiki devolveu 402)'),
  pecas: { face: 'eagle', clearWheel: 'eagle', metalWheel: 'flame', track: '100', tip: 'es' },
  // aproximação: sem STL do bey montado; hR pela conta crua ponta × track (a mesma dos outros beys sem STL). Semente: a roda Flame fica ~3,5 mm acima do track
  // (Flame Libra T125ES e Flame Sagittario C145S) sobre o 100, recentrada pela folga
  alturaDaRoda: faixaMm(15.25, 15.84, fonte('estimativa', 'encaixe ponta × track dos beys com STL',
    'folga crua ponta × track (a conta do tests/content/pilha-bey.test.ts) de −3,10 (Storm, hR 15,0) a −3,69 mm (Rock no 14,5 do STL; Flame −3,44 no 18,0): o hR que dá essa folga com as malhas deste bey (ES × 100)')),
});
