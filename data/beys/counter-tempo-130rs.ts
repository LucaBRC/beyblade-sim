// claude---(hybrid-regra) Counter Tempo 130RS (Hasbro B-165, Befall the Ripper 2-Pack, Beyblade: Metal Fury, 2012; Hybrid Wheel System). Sem STL do bey
// montado. Combo oficial que fecha só com peças que o jogo já tinha; ficou de fora das levas anteriores só pelo aviso Hybrid, que a Oficina não dá mais.
// Massas (as das peças em data/parts): face 1,00 + Energy Ring Tempo 2,70 + Fusion Wheel Counter 29,20 + Spin Track 130 1,30 + Performance Tip RS 0,80
// = 35,00 g
import { bey, faixaMm, fonte } from '../../src/content/autoria.ts';

export default bey({
  id: 'counter-tempo-130rs',
  nome: 'Counter Tempo 130RS',
  sentido: 'direita',
  tipo: 'defesa',
  fonteTipo: fonte('fandom', 'https://beyblade.fandom.com/wiki/Counter_Tempo_130RS',
    'Type=Defense, Face Bolt Tempo + Energy Ring Tempo + Fusion Wheel Counter + Spin Track 130 + Performance Tip RS (infobox da página do bey na Fandom, wikitext pela API do MediaWiki em 07-10-2026)'),
  pecas: { face: 'tempo', clearWheel: 'tempo', metalWheel: 'counter', track: '130', tip: 'rs' },
  // aproximação: sem STL do bey montado; hR pela conta crua ponta × track (15,64 mm) mais a diferença média do estimador nos beys com STL que dividem
  // peça com este (roda, track ou ponta; dif = hR do STL − estimado: fang-leone-130w2d:0,46, grand-cetus-wd145rs:0,23): 0,35 mm, hR 15,99 mm
  alturaDaRoda: faixaMm(15.690, 16.290, fonte('estimativa', 'encaixe ponta × track dos beys com STL',
    'folga crua ponta × track corrigida pela diferença média do estimador nos beys com STL que dividem peça com este (±0,3 mm)')),
});
