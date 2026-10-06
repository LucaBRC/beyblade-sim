// claude---(metal-c) Rock Aries 145D (Takara Tomy BB-57, Hybrid Wheel Custom Set Stamina & Defense Type; Hybrid Wheel System): combo oficial que
// fecha só com peças que o jogo já tinha. Sem STL do bey montado.
// Massas (as das peças em data/parts): face 1,0 (regra do dono) + Energy Ring Aries 2,7 + Fusion Wheel Rock 31,4 + Spin Track 145 1,4 + Performance
// Tip D (Defense) 0,7 = 37,2 g
import { bey, faixaMm, fonte } from '../../src/content/autoria.ts';

export default bey({
  id: 'rock-aries-145d',
  nome: 'Rock Aries 145D',
  sentido: 'direita',
  tipo: 'defesa',
  fonteTipo: fonte('fandom', 'https://beyblade.fandom.com/wiki/Rock_Aries_145D',
    'Type=Defense, Face Bolt aries + Energy Ring aries + Fusion Wheel rock + Spin Track 145 + Performance Tip D (infobox da página do bey na Fandom, lida pela API do MediaWiki em 06-10-2026)'),
  pecas: { face: 'aries', clearWheel: 'aries', metalWheel: 'rock', track: '145', tip: 'd' },
  // aproximação: sem STL do bey montado; hR pela conta crua ponta × track (a mesma dos outros beys sem STL), recentrada pela folga
  alturaDaRoda: faixaMm(14.43, 15.02, fonte('estimativa', 'encaixe ponta × track dos beys com STL',
    'folga crua ponta × track (a conta do tests/content/pilha-bey.test.ts) de −3,10 (Storm, hR 15,0) a −3,69 mm (Rock no 14,5 do STL; Flame −3,44 no 18,0): o hR que dá essa folga com as malhas deste bey (D × 145)')),
});
