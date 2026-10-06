// claude---(metal-b) Hades Gil 100R2F (Hasbro B-128; Hybrid Wheel System). Sem STL do bey montado.
// Massas (as das peças em data/parts): face 1,00 (regra do dono) + Energy Ring Gil 2,70 + Fusion Wheel Hades 39,60 + Spin Track 100 1,00 +
// Performance Tip R2F 0,80 = 45,10 g
import { bey, faixaMm, fonte } from '../../src/content/autoria.ts';

export default bey({
  id: 'hades-gil-100r2f',
  nome: 'Hades Gil 100R2F',
  sentido: 'direita',
  tipo: 'ataque',
  fonteTipo: fonte(
    'fandom', 'https://beyblade.fandom.com/wiki/Hades_Gil_100R2F',
    'Type=Attack, Face Bolt Gil + Energy Ring Gil + Fusion Wheel Hades + Spin Track 100 + Performance Tip R2F (página do bey na Fandom, wikitext pela API do MediaWiki via curl em 06-10-2026)'
  ),
  pecas: { face: 'gil', clearWheel: 'gil', metalWheel: 'hades', track: '100', tip: 'r2f' },
  // aproximação: sem STL do bey montado; hR pela conta crua ponta × track (16,32 mm) mais a diferença média do estimador nos beys com STL que dividem
  // peça com este (roda, track ou ponta; dif = hR do STL − estimado: blitz-striker-100rsf:−2,26, galaxy-pegasus-w105r2f-v2:−1,96,
  // lightning-l-drago-100hf:−0,89): −1,70 mm, hR 14,61 mm
  alturaDaRoda: faixaMm(14.320, 14.910, fonte('estimativa', 'encaixe ponta × track dos beys com STL',
    'folga crua ponta × track corrigida pela diferença média do estimador nos beys com STL que dividem peça com este (±0,3 mm)')),
});
