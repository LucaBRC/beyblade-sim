// claude---(combos-extras) Storm Serpent T125HF (Takara Tomy BB-82, Random Booster Vol. 5 Grand Ketos; Hybrid Wheel System). Sem STL do bey montado.
// Massas (as das peças em data/parts): face 1,0 (regra do dono; a Fandom dá 1,8) + Energy Ring Serpent 2,9 + Fusion Wheel Storm 30,4 + Spin Track Tornado 125
// 1,7 + HF 0,6 = 36,6 g
import { bey, faixaMm, fonte } from '../../src/content/autoria.ts';

export default bey({
  id: 'storm-serpent-t125hf',
  nome: 'Storm Serpent T125HF',
  sentido: 'direita',
  tipo: 'ataque',
  fonteTipo: fonte('fandom', 'https://beyblade.fandom.com/wiki/Storm_Serpent_T125HF', 'Type=Attack, Face Bolt Serpent + Energy Ring Serpent + Fusion Wheel Storm + Spin Track T125 + Performance Tip HF (página do bey na Fandom, lida pela busca web em 06-10-2026: a API do MediaWiki devolveu 402)'),
  pecas: { face: 'serpent', clearWheel: 'serpent', metalWheel: 'storm', track: 't125', tip: 'hf' },
  // aproximação: sem STL do bey montado; hR pela conta crua ponta × track (a mesma dos outros beys sem STL). Semente: o Storm Capricorn M145Q (mesma roda),
  // recentrada pela folga
  alturaDaRoda: faixaMm(14.09, 14.68, fonte('estimativa', 'encaixe ponta × track dos beys com STL',
    'folga crua ponta × track (a conta do tests/content/pilha-bey.test.ts) de −3,10 (Storm, hR 15,0) a −3,69 mm (Rock no 14,5 do STL; Flame −3,44 no 18,0): o hR que dá essa folga com as malhas deste bey (HF × T125)')),
});
