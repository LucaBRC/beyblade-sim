// claude---(metal-c) Tornado Horuseus 130RSF (Takara Tomy, Random Booster Vol. 7 Beat Lynx; o texto da página o chama Cyclone Horuseus 130RSF; Hybrid
// Wheel System): combo oficial que fecha só com peças que o jogo já tinha. Sem STL do bey montado.
// Massas (as das peças em data/parts): face 1,1 (regra do dono) + Energy Ring Horuseus 3,0 + Fusion Wheel Cyclone 32,6 + Spin Track 130 1,3 +
// Performance Tip RSF (Rubber Semi-Flat), forma do STL do dono 0,8 = 38,8 g
import { bey, faixaMm, fonte } from '../../src/content/autoria.ts';

export default bey({
  id: 'tornado-horuseus-130rsf',
  nome: 'Tornado Horuseus 130RSF',
  sentido: 'direita',
  tipo: 'ataque',
  fonteTipo: fonte('fandom', 'https://beyblade.fandom.com/wiki/Tornado_Horuseus_130RSF',
    'Type=Attack, Face Bolt horuseus + Energy Ring horuseus + Fusion Wheel cyclone + Spin Track 130 + Performance Tip RSF (infobox da página do bey na Fandom, lida pela API do MediaWiki em 06-10-2026)'),
  pecas: { face: 'horuseus', clearWheel: 'horuseus', metalWheel: 'cyclone', track: '130', tip: 'rsf' },
  // aproximação: sem STL do bey montado; hR pela conta crua ponta × track (a mesma dos outros beys sem STL), recentrada pela folga
  alturaDaRoda: faixaMm(15.26, 15.85, fonte('estimativa', 'encaixe ponta × track dos beys com STL',
    'folga crua ponta × track (a conta do tests/content/pilha-bey.test.ts) de −3,10 (Storm, hR 15,0) a −3,69 mm (Rock no 14,5 do STL; Flame −3,44 no 18,0): o hR que dá essa folga com as malhas deste bey (RSF × 130)')),
});
