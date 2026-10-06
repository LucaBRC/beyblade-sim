// claude---(metal-b) Galaxy Cancer D125HF (Random Booster Vol. 6 Killer Beafowl; Hybrid Wheel System). Sem STL do bey montado.
// Massas (as das peças em data/parts): face 1,00 (regra do dono) + Energy Ring Gasher 3,10 + Fusion Wheel Galaxy 29,40 + Spin Track D125 1,70 +
// Performance Tip HF 0,60 = 35,80 g
import { bey, faixaMm, fonte } from '../../src/content/autoria.ts';

export default bey({
  id: 'galaxy-cancer-d125hf',
  nome: 'Galaxy Cancer D125HF',
  sentido: 'direita',
  tipo: 'ataque',
  fonteTipo: fonte(
    'fandom', 'https://beyblade.fandom.com/wiki/Galaxy_Cancer_D125HF',
    'Type=Attack, Face Bolt Gasher + Energy Ring Gasher + Fusion Wheel Galaxy + Spin Track D125 + Performance Tip HF (página do bey na Fandom, wikitext pela API do MediaWiki via curl em 06-10-2026)'
  ),
  pecas: { face: 'gasher', clearWheel: 'gasher', metalWheel: 'galaxy', track: 'd125', tip: 'hf' },
  // aproximação: sem STL do bey montado; hR pela conta crua ponta × track (12,43 mm) mais a diferença média do estimador nos beys com STL que dividem
  // peça com este (roda, track ou ponta; dif = hR do STL − estimado: galaxy-pegasus-w105r2f-v2:−1,96, lightning-l-drago-100hf:−0,89,
  // ray-unicorno-d125cs-v2:0,74): −0,70 mm, hR 11,73 mm
  alturaDaRoda: faixaMm(11.431, 12.021, fonte('estimativa', 'encaixe ponta × track dos beys com STL',
    'folga crua ponta × track corrigida pela diferença média do estimador nos beys com STL que dividem peça com este (±0,3 mm)')),
});
