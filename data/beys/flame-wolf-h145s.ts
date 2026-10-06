// claude---(combos-extras) Flame Wolf H145S (Takara Tomy BB-44, Random Booster Vol. 3 Stardust Pegasis; Hybrid Wheel System). Sem STL do bey montado.
// Massas (as das peças em data/parts): face 1,0 (regra do dono) + Energy Ring Wolf 3,1 + Fusion Wheel Flame 32,5 + Spin Track Horn 145 4,0 + S 0,6 = 41,2 g
import { bey, faixaMm, fonte } from '../../src/content/autoria.ts';

export default bey({
  id: 'flame-wolf-h145s',
  nome: 'Flame Wolf H145S',
  sentido: 'direita',
  tipo: 'stamina',
  fonteTipo: fonte('fandom', 'https://beyblade.fandom.com/wiki/Flame_Wolf_H145S', 'Type=Stamina, Right-Spin, Face Bolt Wolf + Energy Ring Wolf + Fusion Wheel Flame + Spin Track H145 + Performance Tip S (página do bey na Fandom, lida pela busca web em 06-10-2026: a API do MediaWiki devolveu 402)'),
  pecas: { face: 'wolf', clearWheel: 'wolf', metalWheel: 'flame', track: 'h145', tip: 's' },
  // aproximação: sem STL do bey montado; hR pela conta crua ponta × track (a mesma dos outros beys sem STL). Semente: o Flame Sagittario C145S (mesma roda e
  // ponta), recentrada pela folga
  alturaDaRoda: faixaMm(17.73, 18.32, fonte('estimativa', 'encaixe ponta × track dos beys com STL',
    'folga crua ponta × track (a conta do tests/content/pilha-bey.test.ts) de −3,10 (Storm, hR 15,0) a −3,69 mm (Rock no 14,5 do STL; Flame −3,44 no 18,0): o hR que dá essa folga com as malhas deste bey (S × H145)')),
});
