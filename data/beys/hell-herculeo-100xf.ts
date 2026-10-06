// claude---(metal-b) Hell Herculeo 100XF (BB-109, Random Booster; Hybrid Wheel System). Sem STL do bey montado.
// A Fandom escreve a roda como Hell: é a Hades do jogo (o mesmo molde, como na Hell Beelzeb 125XF).
// Massas (as das peças em data/parts): face 1,00 (regra do dono) + Energy Ring Herculeo 2,80 + Fusion Wheel Hell 39,60 + Spin Track 100 1,00 +
// Performance Tip XF 0,68 = 45,08 g
import { bey, faixaMm, fonte } from '../../src/content/autoria.ts';

export default bey({
  id: 'hell-herculeo-100xf',
  nome: 'Hell Herculeo 100XF',
  sentido: 'direita',
  tipo: 'equilibrio',
  fonteTipo: fonte(
    'fandom', 'https://beyblade.fandom.com/wiki/Hell_Herculeo_100XF',
    'Type=Balance, Face Bolt Herculeo + Energy Ring Herculeo + Fusion Wheel Hell + Spin Track 100 + Performance Tip XF (página do bey na Fandom, wikitext pela API do MediaWiki via curl em 06-10-2026)'
  ),
  pecas: { face: 'herculeo', clearWheel: 'herculeo', metalWheel: 'hades', track: '100', tip: 'xf' },
  // aproximação: sem STL do bey montado; hR pela conta crua ponta × track (11,94 mm) mais a diferença média do estimador nos beys com STL que dividem
  // peça com este (roda, track ou ponta; dif = hR do STL − estimado: blitz-striker-100rsf:−2,26, lightning-l-drago-100hf:−0,89,
  // mercury-anubis-85xf:1,24, omega-dragonis-85xf:−2,25): −1,04 mm, hR 10,90 mm
  alturaDaRoda: faixaMm(10.601, 11.191, fonte('estimativa', 'encaixe ponta × track dos beys com STL',
    'folga crua ponta × track corrigida pela diferença média do estimador nos beys com STL que dividem peça com este (±0,3 mm)')),
});
