// claude---(combos-extras) Storm Pegasis 100RF Stardust Ver. (Takara Tomy BB-44, Random Booster Vol. 3 Stardust Pegasis, o bey-prêmio; Hybrid Wheel System).
// Sem STL do bey montado.
// Massas (as das peças em data/parts): face 1,0 (regra do dono) + Energy Ring Pegasus I 2,9 + Fusion Wheel Storm 30,4 + Spin Track 100 1,0 + RF 0,8 = 36,1 g
import { bey, faixaMm, fonte } from '../../src/content/autoria.ts';

export default bey({
  id: 'storm-pegasis-100rf',
  nome: 'Storm Pegasis 100RF',
  sentido: 'direita',
  tipo: 'ataque',
  fonteTipo: fonte('fandom', 'https://beyblade.fandom.com/wiki/Storm_Pegasis_100RF', 'Type=Attack, Face Bolt Pegasus I + Energy Ring Pegasus I + Fusion Wheel Storm + Spin Track 100 + Performance Tip RF (página do bey na Fandom, lida pela busca web em 06-10-2026: a API do MediaWiki devolveu 402)'),
  pecas: { face: 'pegasus', clearWheel: 'pegasus', metalWheel: 'storm', track: '100', tip: 'rf' },
  // aproximação: sem STL do bey montado; hR pela conta crua ponta × track (a mesma dos outros beys sem STL). Semente: o Storm Aquario 100HF/S (mesma roda e
  // track), recentrada pela folga
  alturaDaRoda: faixaMm(13.91, 14.50, fonte('estimativa', 'encaixe ponta × track dos beys com STL',
    'folga crua ponta × track (a conta do tests/content/pilha-bey.test.ts) de −3,10 (Storm, hR 15,0) a −3,69 mm (Rock no 14,5 do STL; Flame −3,44 no 18,0): o hR que dá essa folga com as malhas deste bey (RF × 100)')),
});
