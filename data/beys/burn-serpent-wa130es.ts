// claude---(combos-extras) Burn Serpent WA130ES (Takara Tomy BB-82, Random Booster Vol. 5 Grand Ketos; Hybrid Wheel System). Sem STL do bey montado.
// Massas (as das peças em data/parts): face 1,0 (regra do dono; a Fandom dá 1,8) + Energy Ring Serpent 2,9 + Fusion Wheel Burn 31,5 + Spin Track Wing Attack
// 130 2,3 + ES 1,0 = 38,7 g
import { bey, faixaMm, fonte } from '../../src/content/autoria.ts';

export default bey({
  id: 'burn-serpent-wa130es',
  nome: 'Burn Serpent WA130ES',
  sentido: 'direita',
  tipo: 'stamina',
  fonteTipo: fonte('fandom', 'https://beyblade.fandom.com/wiki/Burn_Serpent_WA130ES', 'Type=Stamina, Face Bolt Serpent + Energy Ring Serpent + Fusion Wheel Burn + Spin Track WA130 + Performance Tip ES (página do bey na Fandom, lida pela busca web em 06-10-2026: a API do MediaWiki devolveu 402)'),
  pecas: { face: 'serpent', clearWheel: 'serpent', metalWheel: 'burn', track: 'wa130', tip: 'es' },
  // aproximação: sem STL do bey montado; hR pela conta crua ponta × track (a mesma dos outros beys sem STL). Semente: o Burn Fireblaze 135MS (mesma roda, ~3,2
  // mm acima do track) sobre o WA130, recentrada pela folga
  alturaDaRoda: faixaMm(15.94, 16.53, fonte('estimativa', 'encaixe ponta × track dos beys com STL',
    'folga crua ponta × track (a conta do tests/content/pilha-bey.test.ts) de −3,10 (Storm, hR 15,0) a −3,69 mm (Rock no 14,5 do STL; Flame −3,44 no 18,0): o hR que dá essa folga com as malhas deste bey (ES × WA130)')),
});
