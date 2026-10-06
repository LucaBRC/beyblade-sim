// claude---(metal-c) Storm Pegasis 105HF (Takara Tomy e Mani Limited, Gold Inferno Ver., edição limitada, DVD de Hong Kong; Hybrid Wheel System):
// combo oficial que fecha só com peças que o jogo já tinha. Sem STL do bey montado.
// Massas (as das peças em data/parts): face 1,0 (regra do dono) + Energy Ring Pegasus I 2,9 + Fusion Wheel Storm 30,4 + Spin Track 105 1,1 +
// Performance Tip HF (Hole Flat) 0,6 = 36,0 g
import { bey, faixaMm, fonte } from '../../src/content/autoria.ts';

export default bey({
  id: 'storm-pegasis-105hf',
  nome: 'Storm Pegasis 105HF',
  sentido: 'direita',
  tipo: 'ataque',
  fonteTipo: fonte('fandom', 'https://beyblade.fandom.com/wiki/Storm_Pegasis_105HF',
    'Type=Attack, Face Bolt pegasus + Energy Ring pegasus-i + Fusion Wheel storm + Spin Track 105 + Performance Tip HF (infobox da página do bey na Fandom, lida pela API do MediaWiki em 06-10-2026)'),
  pecas: { face: 'pegasus', clearWheel: 'pegasus-i', metalWheel: 'storm', track: '105', tip: 'hf' },
  // aproximação: sem STL do bey montado; hR pela conta crua ponta × track (a mesma dos outros beys sem STL), recentrada pela folga
  alturaDaRoda: faixaMm(12.27, 12.86, fonte('estimativa', 'encaixe ponta × track dos beys com STL',
    'folga crua ponta × track (a conta do tests/content/pilha-bey.test.ts) de −3,10 (Storm, hR 15,0) a −3,69 mm (Rock no 14,5 do STL; Flame −3,44 no 18,0): o hR que dá essa folga com as malhas deste bey (HF × 105)')),
});
