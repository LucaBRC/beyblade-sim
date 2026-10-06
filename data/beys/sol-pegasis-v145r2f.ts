// claude---(metal-c) Sol Pegasis V145R2F (Takara Tomy, sorteio da CoroCoro Comic, Gold Ver., edição limitada; Hybrid Wheel System): combo oficial que
// fecha só com peças que o jogo já tinha. Sem STL do bey montado.
// Massas (as das peças em data/parts): face 1,0 (regra do dono) + Energy Ring Pegasus II 3,1 + Fusion Wheel Sol 33,6 + Spin Track V145 (Variable 145)
// 3,9 + Performance Tip R2F (Right Rubber Flat) 0,8 = 42,4 g
import { bey, faixaMm, fonte } from '../../src/content/autoria.ts';

export default bey({
  id: 'sol-pegasis-v145r2f',
  nome: 'Sol Pegasis V145R2F',
  sentido: 'direita',
  tipo: 'equilibrio',
  fonteTipo: fonte('fandom', 'https://beyblade.fandom.com/wiki/Sol_Pegasis_V145R²F',
    'Type=Balance, Face Bolt pegasus + Energy Ring pegasus-ii + Fusion Wheel sol + Spin Track V145 + Performance Tip R2F (infobox da página do bey na Fandom, lida pela API do MediaWiki em 06-10-2026)'),
  pecas: { face: 'pegasus', clearWheel: 'pegasus-ii', metalWheel: 'sol', track: 'v145', tip: 'r2f' },
  // aproximação: sem STL do bey montado; hR pela conta crua ponta × track (a mesma dos outros beys sem STL), recentrada pela folga
  alturaDaRoda: faixaMm(17.60, 18.19, fonte('estimativa', 'encaixe ponta × track dos beys com STL',
    'folga crua ponta × track (a conta do tests/content/pilha-bey.test.ts) de −3,10 (Storm, hR 15,0) a −3,69 mm (Rock no 14,5 do STL; Flame −3,44 no 18,0): o hR que dá essa folga com as malhas deste bey (R2F × V145)')),
});
