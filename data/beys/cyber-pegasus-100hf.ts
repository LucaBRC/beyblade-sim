// claude---(metal-a) Cyber Pegasus 100HF (Takara Tomy (brinde do jogo Explode! Cyber Pegasis, 03/12/2009) e Hasbro (jogo Metal Fusion, 12/11/2010);
// Hybrid Wheel System): peças já no jogo, sem STL do bey montado.
// Massas (as das peças em data/parts): face 1,00 (regra do dono) + Energy Ring Pegasus I 2,90 + Fusion Wheel Cyber 29,46 + Spin Track 100 1,00 +
// Performance Tip HF 0,60 = 34,96 g
// aproximação: a Fandom lista o Face Bolt 'Cyber Pegasus' (na Hasbro, de metal), que o jogo não tem; usada a face 'pegasus' (Pegasus I, 1,0 g, mesma
// forma com o P e o S
// cheios), como no Cyber Pegasus 105F da leva combos-extras. A massa é a mesma (1,0 g, regra do dono); a diferença é só a arte do emblema.
import { bey, faixaMm, fonte } from '../../src/content/autoria.ts';

export default bey({
  id: 'cyber-pegasus-100hf',
  nome: 'Cyber Pegasus 100HF',
  sentido: 'direita',
  tipo: 'ataque',
  fonteTipo: fonte('fandom', 'https://beyblade.fandom.com/wiki/Cyber_Pegasus_100HF',
    'Type=Attack, Face Bolt Cyber Pegasus + Energy Ring Pegasus I + Fusion Wheel Cyber + Spin Track 100 + Performance Tip HF (página do bey na Fandom, wikitext pela API do MediaWiki com curl em 06-10-2026)'),
  pecas: { face: 'pegasus', clearWheel: 'pegasus-i', metalWheel: 'cyber', track: '100', tip: 'hf' },
  // aproximação: sem STL do bey montado; hR pela conta crua ponta × track (a mesma dos outros beys sem STL), recentrada pela folga
  alturaDaRoda: faixaMm(13.90, 14.49, fonte('estimativa', 'encaixe ponta × track dos beys com STL',
    'folga crua ponta × track (a conta do tests/content/pilha-bey.test.ts) de −3,10 (Storm, hR 15,0) a −3,69 mm (Rock no 14,5 do STL; Flame −3,44 no 18,0): '
    + 'o hR que dá essa folga com as malhas deste bey (HF × 100)')),
});
