// claude---(metal-b) Hell Horuseus 85RS (Random Booster; Hybrid Wheel System). Sem STL do bey montado.
// Massas (as das peças em data/parts): face 1,11 (regra do dono) + Energy Ring Horuseus 3,00 + Fusion Wheel Hell 39,60 + Spin Track 85 0,86 +
// Performance Tip RS 0,80 = 45,37 g
import { bey, faixaMm, fonte } from '../../src/content/autoria.ts';

export default bey({
  id: 'hell-horuseus-85rs',
  nome: 'Hell Horuseus 85RS',
  sentido: 'direita',
  tipo: 'equilibrio',
  fonteTipo: fonte(
    'fandom', 'https://beyblade.fandom.com/wiki/Hell_Horuseus_85RS',
    'Type=Balance, Face Bolt Horuseus + Energy Ring Horuseus + Fusion Wheel Hell + Spin Track 85 + Performance Tip RS (página do bey na Fandom, wikitext pela API do MediaWiki via curl em 06-10-2026)'
  ),
  pecas: { face: 'horuseus', clearWheel: 'horuseus', metalWheel: 'hades', track: '85', tip: 'rs' },
  // aproximação: sem STL do bey montado; hR pela conta crua ponta × track (12,31 mm) mais a diferença média do estimador nos beys com STL que dividem
  // peça com este (roda, track ou ponta; dif = hR do STL − estimado: grand-cetus-wd145rs:0,23, mercury-anubis-85xf:1,24, omega-dragonis-85xf:−2,25):
  // −0,26 mm, hR 12,05 mm
  alturaDaRoda: faixaMm(11.757, 12.347, fonte('estimativa', 'encaixe ponta × track dos beys com STL',
    'folga crua ponta × track corrigida pela diferença média do estimador nos beys com STL que dividem peça com este (±0,3 mm)')),
});
