// claude---(combos-extras) Dark Sagittario WD145SD (Takara Tomy BB-44, Random Booster Vol. 3 Stardust Pegasis; Hybrid Wheel System). Sem STL do bey montado.
// Massas (as das peças em data/parts): face 1,0 (regra do dono) + Energy Ring Sagittario I 2,8 + Fusion Wheel Dark 31,4 + Spin Track Wide Defense 145 3,6 + SD
// 0,6 = 39,4 g
import { bey, faixaMm, fonte } from '../../src/content/autoria.ts';

export default bey({
  id: 'dark-sagittario-wd145sd',
  nome: 'Dark Sagittario WD145SD',
  sentido: 'direita',
  tipo: 'defesa',
  fonteTipo: fonte('fandom', 'https://beyblade.fandom.com/wiki/Dark_Sagittario_WD145SD', 'Type=Defense, Face Bolt Sagittario + Energy Ring Sagittario + Fusion Wheel Dark + Spin Track WD145 + Performance Tip SD, BB-44 (página do bey na Fandom, lida pela busca web em 06-10-2026: a API do MediaWiki devolveu 402)'),
  pecas: { face: 'sagittario', clearWheel: 'sagittario', metalWheel: 'dark', track: 'wd145', tip: 'sd' },
  // aproximação: sem STL do bey montado; hR pela conta crua ponta × track (a mesma dos outros beys sem STL). Semente: o Dark Wolf DF145FS (mesma roda, track de
  // 145), recentrada pela folga
  alturaDaRoda: faixaMm(14.37, 14.96, fonte('estimativa', 'encaixe ponta × track dos beys com STL',
    'folga crua ponta × track (a conta do tests/content/pilha-bey.test.ts) de −3,10 (Storm, hR 15,0) a −3,69 mm (Rock no 14,5 do STL; Flame −3,44 no 18,0): o hR que dá essa folga com as malhas deste bey (SD × WD145)')),
});
