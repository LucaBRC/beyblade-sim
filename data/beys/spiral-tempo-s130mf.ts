// claude---(metal-c) Spiral Tempo S130MF (Hasbro B-141, Three Thunders 2-Pack; Hybrid Wheel System): combo oficial que fecha só com peças que o jogo
// já tinha. Sem STL do bey montado.
// Massas (as das peças em data/parts): face 1,0 (regra do dono) + Energy Ring Tempo 2,7 + Fusion Wheel Spiral (Screw) 34,2 + Spin Track Shield 130
// 3,3 + Performance Tip MF (Metal Flat) 1,1 = 42,3 g
import { bey, faixaMm, fonte } from '../../src/content/autoria.ts';

export default bey({
  id: 'spiral-tempo-s130mf',
  nome: 'Spiral Tempo S130MF',
  sentido: 'direita',
  tipo: 'equilibrio',
  fonteTipo: fonte('fandom', 'https://beyblade.fandom.com/wiki/Spiral_Tempo_S130MF',
    'Type=Balance, Face Bolt tempo + Energy Ring tempo + Fusion Wheel spiral + Spin Track S130 + Performance Tip MF (infobox da página do bey na Fandom, lida pela API do MediaWiki em 06-10-2026)'),
  pecas: { face: 'tempo', clearWheel: 'tempo', metalWheel: 'spiral', track: 's130', tip: 'mf' },
  // aproximação: sem STL do bey montado; hR pela conta crua ponta × track (a mesma dos outros beys sem STL), recentrada pela folga
  alturaDaRoda: faixaMm(16.62, 17.21, fonte('estimativa', 'encaixe ponta × track dos beys com STL',
    'folga crua ponta × track (a conta do tests/content/pilha-bey.test.ts) de −3,10 (Storm, hR 15,0) a −3,69 mm (Rock no 14,5 do STL; Flame −3,44 no 18,0): o hR que dá essa folga com as malhas deste bey (MF × S130)')),
});
