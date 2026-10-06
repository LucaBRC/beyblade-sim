// claude---(combos-extras) Storm Aries 125S (Hasbro B-103, Darkness Howling Blazer 2-Pack; Hybrid Wheel System). Sem STL do bey montado.
// Massas (as das peças em data/parts): face 1,0 (regra do dono) + Energy Ring Aries 2,7 + Fusion Wheel Storm 30,4 + Spin Track 125 1,0 + S 0,6 = 35,7 g
import { bey, faixaMm, fonte } from '../../src/content/autoria.ts';

export default bey({
  id: 'storm-aries-125s',
  nome: 'Storm Aries 125S',
  sentido: 'direita',
  tipo: 'stamina',
  fonteTipo: fonte('fandom', 'https://beyblade.fandom.com/wiki/Storm_Aries_125S', 'Type=Stamina, Face Bolt Aries + Energy Ring Aries + Fusion Wheel Storm + Spin Track 125 + Performance Tip S (página do bey na Fandom, lida pela busca web em 06-10-2026: a API do MediaWiki devolveu 402)'),
  pecas: { face: 'aries', clearWheel: 'aries', metalWheel: 'storm', track: '125', tip: 's' },
  // aproximação: sem STL do bey montado; hR pela conta crua ponta × track (a mesma dos outros beys sem STL). Semente: o Storm Capricorn M145Q (mesma roda),
  // recentrada pela folga
  alturaDaRoda: faixaMm(14.37, 14.96, fonte('estimativa', 'encaixe ponta × track dos beys com STL',
    'folga crua ponta × track (a conta do tests/content/pilha-bey.test.ts) de −3,10 (Storm, hR 15,0) a −3,69 mm (Rock no 14,5 do STL; Flame −3,44 no 18,0): o hR que dá essa folga com as malhas deste bey (S × 125)')),
});
