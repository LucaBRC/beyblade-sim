// claude---(metal-b) Flame Bull 100F (Hasbro B-101; Hybrid Wheel System). Sem STL do bey montado.
// Massas (as das peças em data/parts): face 1,00 (regra do dono) + Energy Ring Bull 3,30 + Fusion Wheel Flame 32,50 + Spin Track 100 1,00 +
// Performance Tip F 0,60 = 38,40 g
import { bey, faixaMm, fonte } from '../../src/content/autoria.ts';

export default bey({
  id: 'flame-bull-100f',
  nome: 'Flame Bull 100F',
  sentido: 'direita',
  tipo: 'ataque',
  fonteTipo: fonte(
    'fandom', 'https://beyblade.fandom.com/wiki/Flame_Bull_100F',
    'Type=Attack, Face Bolt Bull + Energy Ring Bull + Fusion Wheel Flame + Spin Track 100 + Performance Tip F (página do bey na Fandom, wikitext pela API do MediaWiki via curl em 06-10-2026)'
  ),
  pecas: { face: 'bull', clearWheel: 'bull', metalWheel: 'flame', track: '100', tip: 'f' },
  // aproximação: sem STL do bey montado; hR pela conta crua ponta × track (13,54 mm) mais a diferença média do estimador nos beys com STL que dividem
  // peça com este (roda, track ou ponta; dif = hR do STL − estimado: blitz-striker-100rsf:−2,26, flame-byxis-230wd-v2:−1,15, flame-byxis-230wd:−1,15,
  // flame-libra-t125es:−0,13, lightning-l-drago-100hf:−0,89): −1,11 mm, hR 12,42 mm
  alturaDaRoda: faixaMm(12.130, 12.720, fonte('estimativa', 'encaixe ponta × track dos beys com STL',
    'folga crua ponta × track corrigida pela diferença média do estimador nos beys com STL que dividem peça com este (±0,3 mm)')),
});
