// claude---(metal-a) Cyclone Aquario 90RF (Hasbro B-164 (Spark FX Crushing Blast Barrage 2-Pack); Hybrid Wheel System): peças já no jogo, sem STL do
// bey montado.
// Massas (as das peças em data/parts): face 1,00 (regra do dono) + Energy Ring Aquario 3,30 + Fusion Wheel Cyclone 32,60 + Spin Track 90 0,90 +
// Performance Tip RF 0,80 = 38,60 g
// aproximação: o infobox da Fandom deixa o sentido em branco; 'direita' é inferido (todas as peças do combo são de giro à direita, Hybrid Wheel System).
import { bey, faixaMm, fonte } from '../../src/content/autoria.ts';

export default bey({
  id: 'cyclone-aquario-90rf',
  nome: 'Cyclone Aquario 90RF',
  sentido: 'direita',
  tipo: 'ataque',
  fonteTipo: fonte('fandom', 'https://beyblade.fandom.com/wiki/Cyclone_Aquario_90RF',
    'Type=Attack, Face Bolt Aquario + Energy Ring Aquario + Fusion Wheel Cyclone + Spin Track 90 + Performance Tip RF (página do bey na Fandom, wikitext pela API do MediaWiki com curl em 06-10-2026)'),
  pecas: { face: 'aquario', clearWheel: 'aquario', metalWheel: 'cyclone', track: '90', tip: 'rf' },
  // aproximação: sem STL do bey montado; hR pela conta crua ponta × track (a mesma dos outros beys sem STL), recentrada pela folga
  alturaDaRoda: faixaMm(12.87, 13.46, fonte('estimativa', 'encaixe ponta × track dos beys com STL',
    'folga crua ponta × track (a conta do tests/content/pilha-bey.test.ts) de −3,10 (Storm, hR 15,0) a −3,69 mm (Rock no 14,5 do STL; Flame −3,44 no 18,0): '
    + 'o hR que dá essa folga com as malhas deste bey (RF × 90)')),
});
