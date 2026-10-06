// claude---(metal-d) Poison Pegasus ED145JB (código BB-112 na Fandom, Face-Off 2-Pack Poison Fury Showdown (Metal Masters, 2011); Hybrid Wheel
// System). Sem STL do bey montado. Combo oficial que fecha só com peças que o jogo já tinha (um dos 8 que a trilha metal-b deixou de fora).
// Massas (as das peças em data/parts): face 1,00 + Energy Ring Pegasus I 2,90 + Fusion Wheel Poison 29,80 + Spin Track ED145 3,60 + Performance Tip
// JB 0,60 = 37,90 g
import { bey, faixaMm, fonte } from '../../src/content/autoria.ts';

export default bey({
  id: 'poison-pegasus-ed145jb',
  nome: 'Poison Pegasus ED145JB',
  sentido: 'direita',
  tipo: 'ataque',
  fonteTipo: fonte('fandom', 'https://beyblade.fandom.com/wiki/Poison_Pegasus_ED145JB',
    'Type=Attack, Face Bolt Pegasus + Energy Ring Pegasus I + Fusion Wheel Poison + Spin Track ED145 + Performance Tip JB (infobox da página do bey na Fandom, wikitext pela API do MediaWiki em 06-10-2026)'),
  pecas: { face: 'pegasus', clearWheel: 'pegasus-i', metalWheel: 'poison', track: 'ed145', tip: 'jb' },
  // aproximação: sem STL do bey montado; hR pela conta crua ponta × track (15,01 mm) mais a diferença média do estimador nos beys com STL que dividem
  // peça com este (roda, track ou ponta; dif = hR do STL − estimado: spiral-lyre-ed145mf:-0,00): -0,00 mm, hR 15,01 mm
  alturaDaRoda: faixaMm(14.713, 15.303, fonte('estimativa', 'encaixe ponta × track dos beys com STL',
    'folga crua ponta × track corrigida pela diferença média do estimador nos beys com STL que dividem peça com este (±0,3 mm)')),
});
