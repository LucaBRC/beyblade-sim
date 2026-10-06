// claude---(metal-b) Hell Crown 130FB (BB-116, Random Booster; Hybrid Wheel System). Sem STL do bey montado.
// Massas (as das peças em data/parts): face 1,00 (regra do dono) + Energy Ring Crown 3,10 + Fusion Wheel Hades 39,60 + Spin Track 130 1,30 +
// Performance Tip FB 0,60 = 45,60 g
import { bey, faixaMm, fonte } from '../../src/content/autoria.ts';

export default bey({
  id: 'hell-crown-130fb',
  nome: 'Hell Crown 130FB',
  sentido: 'direita',
  tipo: 'ataque',
  fonteTipo: fonte(
    'fandom', 'https://beyblade.fandom.com/wiki/Hell_Crown_130FB',
    'Type=Attack, Face Bolt Crown + Energy Ring Crown + Fusion Wheel Hades + Spin Track 130 + Performance Tip FB (página do bey na Fandom, wikitext pela API do MediaWiki via curl em 06-10-2026)'
  ),
  pecas: { face: 'crown', clearWheel: 'crown', metalWheel: 'hades', track: '130', tip: 'fb' },
  // aproximação: sem STL do bey montado; hR pela conta crua ponta × track (15,07 mm) mais a diferença média do estimador nos beys com STL que dividem
  // peça com este (roda, track ou ponta; dif = hR do STL − estimado: fang-leone-130w2d:0,46): +0,46 mm, hR 15,53 mm
  alturaDaRoda: faixaMm(15.233, 15.823, fonte('estimativa', 'encaixe ponta × track dos beys com STL',
    'folga crua ponta × track corrigida pela diferença média do estimador nos beys com STL que dividem peça com este (±0,3 mm)')),
});
