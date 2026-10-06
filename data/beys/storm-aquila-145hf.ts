// claude---(combos-extras) Storm Aquila 145HF (Takara Tomy BB-60, Random Booster Vol. 4 Mirage Virgo; Hybrid Wheel System). A Aquila é a águia: face e anel do
// jogo são os do Earth Eagle. Sem STL do bey montado.
// Massas (as das peças em data/parts): face 1,0 (regra do dono) + Energy Ring Aquila (Eagle) 2,9 + Fusion Wheel Storm 30,4 + Spin Track 145 1,4 + HF 0,6 = 36,3
// g
import { bey, faixaMm, fonte } from '../../src/content/autoria.ts';

export default bey({
  id: 'storm-aquila-145hf',
  nome: 'Storm Aquila 145HF',
  sentido: 'direita',
  tipo: 'ataque',
  fonteTipo: fonte('fandom', 'https://beyblade.fandom.com/wiki/Storm_Aquila_145HF', 'Type=Attack, Face Bolt Aquila (Eagle) + Energy Ring Aquila + Fusion Wheel Storm + Spin Track 145 + Performance Tip HF (página do bey na Fandom, lida pela busca web em 06-10-2026: a API do MediaWiki devolveu 402)'),
  pecas: { face: 'eagle', clearWheel: 'eagle', metalWheel: 'storm', track: '145', tip: 'hf' },
  // aproximação: sem STL do bey montado; hR pela conta crua ponta × track (a mesma dos outros beys sem STL). Semente: o Storm Capricorn M145Q (mesma roda,
  // track alto), recentrada pela folga
  alturaDaRoda: faixaMm(16.20, 16.79, fonte('estimativa', 'encaixe ponta × track dos beys com STL',
    'folga crua ponta × track (a conta do tests/content/pilha-bey.test.ts) de −3,10 (Storm, hR 15,0) a −3,69 mm (Rock no 14,5 do STL; Flame −3,44 no 18,0): o hR que dá essa folga com as malhas deste bey (HF × 145)')),
});
