// claude---(combos-extras) Storm Libra 145S (Takara Tomy BB-60, Random Booster Vol. 4 Mirage Virgo; Hybrid Wheel System). Sem STL do bey montado.
// Massas (as das peças em data/parts): face 1,0 (regra do dono) + Energy Ring Libra 3,0 + Fusion Wheel Storm 30,4 + Spin Track 145 1,4 + S 0,6 = 36,4 g
import { bey, faixaMm, fonte } from '../../src/content/autoria.ts';

export default bey({
  id: 'storm-libra-145s',
  nome: 'Storm Libra 145S',
  sentido: 'direita',
  tipo: 'equilibrio',
  fonteTipo: fonte('fandom', 'https://beyblade.fandom.com/wiki/Storm_Libra_145S', 'Type=Balance, Right-Spin, Face Bolt Libra + Energy Ring Libra + Fusion Wheel Storm + Spin Track 145 + Performance Tip S (página do bey na Fandom, lida pela busca web em 06-10-2026: a API do MediaWiki devolveu 402)'),
  pecas: { face: 'libra', clearWheel: 'libra', metalWheel: 'storm', track: '145', tip: 's' },
  // aproximação: sem STL do bey montado; hR pela conta crua ponta × track (a mesma dos outros beys sem STL). Semente: o Storm Capricorn M145Q (mesma roda,
  // track alto), recentrada pela folga
  alturaDaRoda: faixaMm(16.34, 16.93, fonte('estimativa', 'encaixe ponta × track dos beys com STL',
    'folga crua ponta × track (a conta do tests/content/pilha-bey.test.ts) de −3,10 (Storm, hR 15,0) a −3,69 mm (Rock no 14,5 do STL; Flame −3,44 no 18,0): o hR que dá essa folga com as malhas deste bey (S × 145)')),
});
