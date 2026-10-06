// claude---(combos-extras) Storm Sagittario 145SD (Takara Tomy BB-44, Random Booster Vol. 3 Stardust Pegasis; Hybrid Wheel System). Sem STL do bey montado.
// Massas (as das peças em data/parts): face 1,0 (regra do dono) + Energy Ring Sagittario 2,8 + Fusion Wheel Storm 30,4 + Spin Track 145 1,4 + SD 0,6 = 36,2 g
import { bey, faixaMm, fonte } from '../../src/content/autoria.ts';

export default bey({
  id: 'storm-sagittario-145sd',
  nome: 'Storm Sagittario 145SD',
  sentido: 'direita',
  tipo: 'equilibrio',
  fonteTipo: fonte('fandom', 'https://beyblade.fandom.com/wiki/Storm_Sagittario_145SD', 'Type=Balance, Right-Spin, Face Bolt Sagittario + Energy Ring Sagittario + Fusion Wheel Storm + Spin Track 145 + Performance Tip SD (página do bey na Fandom, lida pela busca web em 06-10-2026: a API do MediaWiki devolveu 402)'),
  pecas: { face: 'sagittario', clearWheel: 'sagittario', metalWheel: 'storm', track: '145', tip: 'sd' },
  // aproximação: sem STL do bey montado; hR pela conta crua ponta × track (a mesma dos outros beys sem STL). Semente: o Storm Capricorn M145Q (mesma roda,
  // track alto), recentrada pela folga
  alturaDaRoda: faixaMm(16.35, 16.94, fonte('estimativa', 'encaixe ponta × track dos beys com STL',
    'folga crua ponta × track (a conta do tests/content/pilha-bey.test.ts) de −3,10 (Storm, hR 15,0) a −3,69 mm (Rock no 14,5 do STL; Flame −3,44 no 18,0): o hR que dá essa folga com as malhas deste bey (SD × 145)')),
});
