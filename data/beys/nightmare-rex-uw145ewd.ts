// claude---(metal-b) Nightmare Rex UW145EWD (BB-117; Hybrid Wheel System). Sem STL do bey montado.
// Massas (as das peças em data/parts): face 1,00 (regra do dono) + Energy Ring Rex 2,73 + Fusion Wheel Nightmare 32,81 + Spin Track UW145 3,50 +
// Performance Tip EWD 1,20 = 41,24 g
import { bey, faixaMm, fonte } from '../../src/content/autoria.ts';

export default bey({
  id: 'nightmare-rex-uw145ewd',
  nome: 'Nightmare Rex UW145EWD',
  sentido: 'direita',
  tipo: 'equilibrio',
  fonteTipo: fonte(
    'fandom', 'https://beyblade.fandom.com/wiki/Nightmare_Rex_UW145EWD',
    'Type=Balance, Face Bolt Rex + Energy Ring Rex + Fusion Wheel Nightmare + Spin Track UW145 + Performance Tip EWD (página do bey na Fandom, wikitext pela API do MediaWiki via curl em 06-10-2026)'
  ),
  pecas: { face: 'rex', clearWheel: 'rex', metalWheel: 'nightmare', track: 'uw145', tip: 'ewd' },
  // aproximação: sem STL do bey montado; hR pela conta crua ponta × track (15,11 mm) mais a diferença média do estimador nos beys com STL que dividem
  // peça com este (roda, track ou ponta; dif = hR do STL − estimado: evil-befall-uw145ewd:0,31): +0,31 mm, hR 15,41 mm
  alturaDaRoda: faixaMm(15.117, 15.707, fonte('estimativa', 'encaixe ponta × track dos beys com STL',
    'folga crua ponta × track corrigida pela diferença média do estimador nos beys com STL que dividem peça com este (±0,3 mm)')),
});
