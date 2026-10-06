// claude---(metal-b) Flame Aries H145FS (Metal Fusion; Hybrid Wheel System). Sem STL do bey montado.
// Massas (as das peças em data/parts): face 1,00 (regra do dono) + Energy Ring Aries 2,70 + Fusion Wheel Flame 32,50 + Spin Track H145 4,00 +
// Performance Tip FS 0,60 = 40,80 g
import { bey, faixaMm, fonte } from '../../src/content/autoria.ts';

export default bey({
  id: 'flame-aries-h145fs',
  nome: 'Flame Aries H145FS',
  sentido: 'direita',
  tipo: 'equilibrio',
  fonteTipo: fonte(
    'fandom', 'https://beyblade.fandom.com/wiki/Flame_Aries_H145FS',
    'Type=Balance, Face Bolt Aries + Energy Ring Aries + Fusion Wheel Flame + Spin Track H145 + Performance Tip FS (página do bey na Fandom, wikitext pela API do MediaWiki via curl em 06-10-2026)'
  ),
  pecas: { face: 'aries', clearWheel: 'aries', metalWheel: 'flame', track: 'h145', tip: 'fs' },
  // aproximação: sem STL do bey montado; hR pela conta crua ponta × track (20,62 mm) mais a diferença média do estimador nos beys com STL que dividem
  // peça com este (roda, track ou ponta; dif = hR do STL − estimado: flame-byxis-230wd-v2:−1,15, flame-byxis-230wd:−1,15, flame-libra-t125es:−0,13):
  // −0,81 mm, hR 19,81 mm
  alturaDaRoda: faixaMm(19.518, 20.108, fonte('estimativa', 'encaixe ponta × track dos beys com STL',
    'folga crua ponta × track corrigida pela diferença média do estimador nos beys com STL que dividem peça com este (±0,3 mm)')),
});
