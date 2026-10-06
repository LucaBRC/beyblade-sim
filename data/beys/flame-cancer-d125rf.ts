// claude---(metal-b) Flame Cancer D125RF (BB-100, Random Booster; Hybrid Wheel System). Sem STL do bey montado.
// Massas (as das peças em data/parts): face 1,00 (regra do dono) + Energy Ring Cancer 3,10 + Fusion Wheel Flame 32,50 + Spin Track D125 1,70 +
// Performance Tip RF 0,80 = 39,10 g
import { bey, faixaMm, fonte } from '../../src/content/autoria.ts';

export default bey({
  id: 'flame-cancer-d125rf',
  nome: 'Flame Cancer D125RF',
  sentido: 'direita',
  tipo: 'equilibrio',
  fonteTipo: fonte(
    'fandom', 'https://beyblade.fandom.com/wiki/Flame_Cancer_D125RF',
    'Type=Balance, Face Bolt Cancer + Energy Ring Cancer + Fusion Wheel Flame + Spin Track D125 + Performance Tip RF (página do bey na Fandom, wikitext pela API do MediaWiki via curl em 06-10-2026)'
  ),
  pecas: { face: 'gasher', clearWheel: 'gasher', metalWheel: 'flame', track: 'd125', tip: 'rf' },
  // aproximação: sem STL do bey montado; hR pela conta crua ponta × track (17,69 mm) mais a diferença média do estimador nos beys com STL que dividem
  // peça com este (roda, track ou ponta; dif = hR do STL − estimado: flame-byxis-230wd-v2:−1,15, flame-byxis-230wd:−1,15, flame-libra-t125es:−0,13,
  // ray-unicorno-d125cs-v2:0,74, storm-pegasus-105rf:0,45): −0,25 mm, hR 17,44 mm
  alturaDaRoda: faixaMm(17.145, 17.735, fonte('estimativa', 'encaixe ponta × track dos beys com STL',
    'folga crua ponta × track corrigida pela diferença média do estimador nos beys com STL que dividem peça com este (±0,3 mm)')),
});
