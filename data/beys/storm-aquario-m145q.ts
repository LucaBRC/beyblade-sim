// claude---(combos-extras) Storm Aquario M145Q (Takara Tomy BB-56, Hybrid Wheel Custom Set Attack & Balance Type; Hybrid Wheel System): o Storm Capricorn M145Q
// com a face e o anel do Aquario. Sem STL do bey montado.
// Massas (as das peças em data/parts): face 1,0 (regra do dono) + Energy Ring Aquario 3,3 + Fusion Wheel Storm 30,4 + Spin Track Move 145 4,2 + Q 0,6 = 39,5 g
import { bey, faixaMm, fonte } from '../../src/content/autoria.ts';

export default bey({
  id: 'storm-aquario-m145q',
  nome: 'Storm Aquario M145Q',
  sentido: 'direita',
  tipo: 'ataque',
  fonteTipo: fonte('fandom', 'https://beyblade.fandom.com/wiki/Storm_Aquario_M145Q', 'Type=Attack, Face Bolt Aquario + Energy Ring Aquario + Fusion Wheel Storm + Spin Track M145 + Performance Tip Quake (página do bey na Fandom, lida pela busca web em 06-10-2026: a API do MediaWiki devolveu 402)'),
  pecas: { face: 'aquario', clearWheel: 'aquario', metalWheel: 'storm', track: 'm145', tip: 'q' },
  // aproximação: sem STL do bey montado; hR pela conta crua ponta × track. Semente: o Storm Capricorn M145Q (a mesma roda, track e ponta), recentrada pela
  // folga
  alturaDaRoda: faixaMm(16.70, 17.29, fonte('estimativa', 'encaixe ponta × track dos beys com STL',
    'folga crua ponta × track (a conta do tests/content/pilha-bey.test.ts) de −3,10 (Storm, hR 15,0) a −3,69 mm (Rock no 14,5 do STL; Flame −3,44 no 18,0): o hR que dá essa folga com as malhas deste bey (Q × M145)')),
});
