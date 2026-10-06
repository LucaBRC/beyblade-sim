// claude---(metal-c) Storm Pegasis C145WF (Takara Tomy, Galaxy Red Ver., edição limitada, sorteio da CoroCoro Comic; Hybrid Wheel System): combo
// oficial que fecha só com peças que o jogo já tinha. Sem STL do bey montado.
// Massas (as das peças em data/parts): face 1,0 (regra do dono) + Energy Ring Pegasus I 2,9 + Fusion Wheel Storm 30,4 + Spin Track Claw 145 3,2 +
// Performance Tip WF (Wide Flat) 0,6 = 38,1 g
import { bey, faixaMm, fonte } from '../../src/content/autoria.ts';

export default bey({
  id: 'storm-pegasis-c145wf',
  nome: 'Storm Pegasis C145WF',
  sentido: 'direita',
  tipo: 'ataque',
  fonteTipo: fonte('fandom', 'https://beyblade.fandom.com/wiki/Storm_Pegasis_C145WF',
    'Type=Attack, Face Bolt pegasus + Energy Ring pegasus-i + Fusion Wheel storm + Spin Track C145 + Performance Tip WF (infobox da página do bey na Fandom, lida pela API do MediaWiki em 06-10-2026)'),
  pecas: { face: 'pegasus', clearWheel: 'pegasus-i', metalWheel: 'storm', track: 'c145', tip: 'wf' },
  // aproximação: sem STL do bey montado; hR pela conta crua ponta × track (a mesma dos outros beys sem STL), recentrada pela folga
  alturaDaRoda: faixaMm(16.52, 17.11, fonte('estimativa', 'encaixe ponta × track dos beys com STL',
    'folga crua ponta × track (a conta do tests/content/pilha-bey.test.ts) de −3,10 (Storm, hR 15,0) a −3,69 mm (Rock no 14,5 do STL; Flame −3,44 no 18,0): o hR que dá essa folga com as malhas deste bey (WF × C145)')),
});
