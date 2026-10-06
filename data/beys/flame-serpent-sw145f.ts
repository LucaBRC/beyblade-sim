// claude---(metal-b) Flame Serpent SW145F (Hasbro B-120; Hybrid Wheel System). Sem STL do bey montado.
// Massas (as das peças em data/parts): face 1,00 (regra do dono) + Energy Ring Serpent 2,90 + Fusion Wheel Flame 32,50 + Spin Track SW145 4,20 +
// Performance Tip F 0,60 = 41,20 g
import { bey, faixaMm, fonte } from '../../src/content/autoria.ts';

export default bey({
  id: 'flame-serpent-sw145f',
  nome: 'Flame Serpent SW145F',
  sentido: 'direita',
  tipo: 'equilibrio',
  fonteTipo: fonte(
    'fandom', 'https://beyblade.fandom.com/wiki/Flame_Serpent_SW145F',
    'Type=Balance, Face Bolt Serpent + Energy Ring Serpent + Fusion Wheel Flame + Spin Track SW145 + Performance Tip F (página do bey na Fandom, wikitext pela API do MediaWiki via curl em 06-10-2026)'
  ),
  pecas: { face: 'serpent', clearWheel: 'serpent', metalWheel: 'flame', track: 'sw145', tip: 'f' },
  // aproximação: sem STL do bey montado; hR pela conta crua ponta × track (18,09 mm) mais a diferença média do estimador nos beys com STL que dividem
  // peça com este (roda, track ou ponta; dif = hR do STL − estimado: flame-byxis-230wd-v2:−1,15, flame-byxis-230wd:−1,15, flame-libra-t125es:−0,13):
  // −0,81 mm, hR 17,28 mm
  alturaDaRoda: faixaMm(16.984, 17.574, fonte('estimativa', 'encaixe ponta × track dos beys com STL',
    'folga crua ponta × track corrigida pela diferença média do estimador nos beys com STL que dividem peça com este (±0,3 mm)')),
});
