// claude---(metal-d) Poison Virgo ED145ES (Hasbro B-117 (Metal Masters, 2011; também no Thermal Gemios VS Poison Virgo 2-Pack); Hybrid Wheel System).
// Sem STL do bey montado. Combo oficial que fecha só com peças que o jogo já tinha (um dos 8 que a trilha metal-b deixou de fora).
// Massas (as das peças em data/parts): face 1,00 + Energy Ring Virgo 2,80 + Fusion Wheel Poison 29,80 + Spin Track ED145 3,60 + Performance Tip ES
// 1,00 = 38,20 g
import { bey, faixaMm, fonte } from '../../src/content/autoria.ts';

export default bey({
  id: 'poison-virgo-ed145es',
  nome: 'Poison Virgo ED145ES',
  sentido: 'direita',
  tipo: 'equilibrio',
  fonteTipo: fonte('fandom', 'https://beyblade.fandom.com/wiki/Poison_Virgo_ED145ES',
    'Type=Balance, Face Bolt Virgo + Energy Ring Virgo + Fusion Wheel Poison + Spin Track ED145 + Performance Tip ES (infobox da página do bey na Fandom, wikitext pela API do MediaWiki em 06-10-2026)'),
  pecas: { face: 'virgo', clearWheel: 'virgo', metalWheel: 'poison', track: 'ed145', tip: 'es' },
  // aproximação: sem STL do bey montado; hR pela conta crua ponta × track (17,27 mm) mais a diferença média do estimador nos beys com STL que dividem
  // peça com este (roda, track ou ponta; dif = hR do STL − estimado: flame-libra-t125es:-0,13, spiral-lyre-ed145mf:-0,00): -0,07 mm, hR 17,20 mm
  alturaDaRoda: faixaMm(16.910, 17.500, fonte('estimativa', 'encaixe ponta × track dos beys com STL',
    'folga crua ponta × track corrigida pela diferença média do estimador nos beys com STL que dividem peça com este (±0,3 mm)')),
});
