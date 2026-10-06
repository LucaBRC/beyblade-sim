// claude---(metal-d) Poison Unicorno 130HF (Takara Tomy BB-82, Random Booster Vol. 5 Grand Ketos (2010); Hybrid Wheel System). Sem STL do bey
// montado. Combo oficial que fecha só com peças que o jogo já tinha (um dos 8 que a trilha metal-b deixou de fora).
// Massas (as das peças em data/parts): face 1,00 + Energy Ring Unicorno 2,70 + Fusion Wheel Poison 29,80 + Spin Track 130 1,30 + Performance Tip HF
// 0,60 = 35,40 g
import { bey, faixaMm, fonte } from '../../src/content/autoria.ts';

export default bey({
  id: 'poison-unicorno-130hf',
  nome: 'Poison Unicorno 130HF',
  sentido: 'direita',
  tipo: 'ataque',
  fonteTipo: fonte('fandom', 'https://beyblade.fandom.com/wiki/Poison_Unicorno_130HF',
    'Type=Attack, Face Bolt Unicorno + Energy Ring Unicorno + Fusion Wheel Poison + Spin Track 130 + Performance Tip HF (infobox da página do bey na Fandom, wikitext pela API do MediaWiki em 06-10-2026)'),
  pecas: { face: 'unicorno', clearWheel: 'unicorno', metalWheel: 'poison', track: '130', tip: 'hf' },
  // aproximação: sem STL do bey montado; hR pela conta crua ponta × track (14,01 mm) mais a diferença média do estimador nos beys com STL que dividem
  // peça com este (roda, track ou ponta; dif = hR do STL − estimado: fang-leone-130w2d:0,46, lightning-l-drago-100hf:-0,89): -0,21 mm, hR 13,79 mm
  alturaDaRoda: faixaMm(13.499, 14.089, fonte('estimativa', 'encaixe ponta × track dos beys com STL',
    'folga crua ponta × track corrigida pela diferença média do estimador nos beys com STL que dividem peça com este (±0,3 mm)')),
});
