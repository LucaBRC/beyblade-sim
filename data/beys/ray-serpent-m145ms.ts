// claude---(metal-c) Ray Serpent M145MS (Hasbro B-113, Shadow Strike Stand-off Face Off Pack, um Dark Wolf DF145FS recolorido; Hybrid Wheel System):
// combo oficial que fecha só com peças que o jogo já tinha. Sem STL do bey montado.
// Massas (as das peças em data/parts): face 1,0 (regra do dono) + Energy Ring Serpent 2,9 + Fusion Wheel Ray 29,4 + Spin Track Move 145 4,2 +
// Performance Tip MS (Metal Sharp / Metal Spike) 1,3 = 38,8 g
import { bey, faixaMm, fonte } from '../../src/content/autoria.ts';

export default bey({
  id: 'ray-serpent-m145ms',
  nome: 'Ray Serpent M145MS',
  sentido: 'direita',
  tipo: 'equilibrio',
  fonteTipo: fonte('fandom', 'https://beyblade.fandom.com/wiki/Ray_Serpent_M145MS',
    'Type=Balance, Face Bolt serpent + Energy Ring serpent + Fusion Wheel ray + Spin Track M145 + Performance Tip MS (infobox da página do bey na Fandom, lida pela API do MediaWiki em 06-10-2026)'),
  pecas: { face: 'serpent', clearWheel: 'serpent', metalWheel: 'ray', track: 'm145', tip: 'ms' },
  // aproximação: sem STL do bey montado; hR pela conta crua ponta × track (a mesma dos outros beys sem STL), recentrada pela folga
  alturaDaRoda: faixaMm(17.96, 18.55, fonte('estimativa', 'encaixe ponta × track dos beys com STL',
    'folga crua ponta × track (a conta do tests/content/pilha-bey.test.ts) de −3,10 (Storm, hR 15,0) a −3,69 mm (Rock no 14,5 do STL; Flame −3,44 no 18,0): o hR que dá essa folga com as malhas deste bey (MS × M145)')),
});
