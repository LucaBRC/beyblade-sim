// claude---(combos-extras) Grand Cetus T125RS (Hasbro; Takara: Grand Ketos T125RS, BB-82, Random Booster Vol. 5 Grand Ketos, bey-prêmio; Hybrid Wheel System):
// as peças do Grand Cetus WD145RS com o track Tornado 125. Sem STL do bey montado.
// Massas (as das peças em data/parts): face 1,0 (regra do dono) + Energy Ring Cetus 2,5 + Fusion Wheel Grand 29,3 + Spin Track Tornado 125 1,7 + RS 0,8 = 35,3
// g
import { bey, faixaMm, fonte } from '../../src/content/autoria.ts';

export default bey({
  id: 'grand-cetus-t125rs',
  nome: 'Grand Cetus T125RS',
  sentido: 'direita',
  tipo: 'defesa',
  fonteTipo: fonte('fandom', 'https://beyblade.fandom.com/wiki/Grand_Cetus_T125RS', 'Type=Defense, Face Bolt Cetus + Energy Ring Cetus + Fusion Wheel Grand + Spin Track T125 + Performance Tip RS (página do bey na Fandom, lida pela busca web em 06-10-2026: a API do MediaWiki devolveu 402)'),
  pecas: { face: 'cetus', clearWheel: 'cetus', metalWheel: 'grand', track: 't125', tip: 'rs' },
  // aproximação: sem STL do bey montado (o do WD145RS não serve: outro track); hR pela conta crua ponta × track. Semente: o Grand Cetus WD145RS (17,95 da
  // montagem do STL) menos o que o T125 fica abaixo do WD145, recentrada pela folga
  alturaDaRoda: faixaMm(15.38, 15.97, fonte('estimativa', 'encaixe ponta × track dos beys com STL',
    'folga crua ponta × track (a conta do tests/content/pilha-bey.test.ts) de −3,10 (Storm, hR 15,0) a −3,69 mm (Rock no 14,5 do STL; Flame −3,44 no 18,0): o hR que dá essa folga com as malhas deste bey (RS × T125)')),
});
