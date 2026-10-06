// claude---(combos-extras) Flame Bull 105WB (Takara Tomy BB-44, Random Booster Vol. 3 Stardust Pegasis; Hybrid Wheel System). Sem STL do bey montado.
// Massas (as das peças em data/parts): face 1,0 (regra do dono) + Energy Ring Bull 3,3 + Fusion Wheel Flame 32,5 + Spin Track 105 1,1 + WB 0,6 = 38,5 g
import { bey, faixaMm, fonte } from '../../src/content/autoria.ts';

export default bey({
  id: 'flame-bull-105wb',
  nome: 'Flame Bull 105WB',
  sentido: 'direita',
  tipo: 'defesa',
  fonteTipo: fonte('fandom', 'https://beyblade.fandom.com/wiki/Flame_Bull_105WB', 'Type=Defense, Right-Spin, Face Bolt Bull + Fusion Wheel Flame + Spin Track 105 + Performance Tip Wide Ball (página do bey na Fandom, lida pela busca web em 06-10-2026: a API do MediaWiki devolveu 402; o anel Bull pela página do Rock Bull WD145HF, do mesmo booster)'),
  pecas: { face: 'bull', clearWheel: 'bull', metalWheel: 'flame', track: '105', tip: 'wb' },
  // aproximação: sem STL do bey montado; hR pela conta crua ponta × track (a mesma dos outros beys sem STL). Semente: a roda Flame fica ~3,5 mm acima do track
  // (Flame Libra T125ES e Flame Sagittario C145S) sobre o 105, recentrada pela folga
  alturaDaRoda: faixaMm(13.86, 14.45, fonte('estimativa', 'encaixe ponta × track dos beys com STL',
    'folga crua ponta × track (a conta do tests/content/pilha-bey.test.ts) de −3,10 (Storm, hR 15,0) a −3,69 mm (Rock no 14,5 do STL; Flame −3,44 no 18,0): o hR que dá essa folga com as malhas deste bey (WB × 105)')),
});
