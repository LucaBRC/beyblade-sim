// claude---(combos-extras) Storm Leone 100HF (Hasbro B-105, Red Horn Uppercut 2-Pack; Hybrid Wheel System). Sem STL do bey montado.
// Massas (as das peças em data/parts): face 1,0 (regra do dono) + Energy Ring Leone I 3,0 + Fusion Wheel Storm 30,4 + Spin Track 100 1,0 + HF 0,6 = 36,0 g
import { bey, faixaMm, fonte } from '../../src/content/autoria.ts';

export default bey({
  id: 'storm-leone-100hf',
  nome: 'Storm Leone 100HF',
  sentido: 'direita',
  tipo: 'ataque',
  fonteTipo: fonte('fandom', 'https://beyblade.fandom.com/wiki/Storm_Leone_100HF', 'Type=Attack, Face Bolt Leone I + Energy Ring Leone I + Fusion Wheel Storm + Spin Track 100 + Performance Tip HF (página do bey na Fandom, lida pela busca web em 06-10-2026: a API do MediaWiki devolveu 402)'),
  pecas: { face: 'leone', clearWheel: 'leone', metalWheel: 'storm', track: '100', tip: 'hf' },
  // aproximação: sem STL do bey montado; hR pela conta crua ponta × track (a mesma dos outros beys sem STL). Semente: o Storm Aquario 100HF/S (mesma roda e
  // track), recentrada pela folga
  alturaDaRoda: faixaMm(11.76, 12.35, fonte('estimativa', 'encaixe ponta × track dos beys com STL',
    'folga crua ponta × track (a conta do tests/content/pilha-bey.test.ts) de −3,10 (Storm, hR 15,0) a −3,69 mm (Rock no 14,5 do STL; Flame −3,44 no 18,0): o hR que dá essa folga com as malhas deste bey (HF × 100)')),
});
