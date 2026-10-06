// claude---(metal-d) Grand Capricorn 145D (Hasbro B-134, Team Excalibur Set (Metal Masters, 2012); a Takara Tomy não o lançou avulso; Hybrid Wheel
// System). Sem STL do bey montado. Combo oficial que fecha só com peças que o jogo já tinha (um dos 8 que a trilha metal-b deixou de fora).
// Massas (as das peças em data/parts): face 1,00 + Energy Ring Capricorn 3,00 + Fusion Wheel Grand 29,30 + Spin Track 145 1,40 + Performance Tip D
// 0,70 = 35,40 g
import { bey, faixaMm, fonte } from '../../src/content/autoria.ts';

export default bey({
  id: 'grand-capricorn-145d',
  nome: 'Grand Capricorn 145D',
  sentido: 'direita',
  tipo: 'defesa',
  fonteTipo: fonte('fandom', 'https://beyblade.fandom.com/wiki/Grand_Capricorn_145D',
    'Type=Defense, Face Bolt Capricorn + Energy Ring Capricorn + Fusion Wheel Grand + Spin Track 145 + Performance Tip D (infobox da página do bey na Fandom, wikitext pela API do MediaWiki em 06-10-2026)'),
  pecas: { face: 'capricorn', clearWheel: 'capricorn', metalWheel: 'grand', track: '145', tip: 'd' },
  // aproximação: sem STL do bey montado; hR pela conta crua ponta × track (15,67 mm) mais a diferença média do estimador nos beys com STL que dividem
  // peça com este (roda, track ou ponta; dif = hR do STL − estimado: grand-cetus-wd145rs:0,23, kreis-cygnus-145wd:-0,42, proto-nemesis-ad145d:0,11,
  // rock-leone-145wb:0,91, twisted-tempo-145wd:0,80): 0,33 mm, hR 16,00 mm
  alturaDaRoda: faixaMm(15.700, 16.290, fonte('estimativa', 'encaixe ponta × track dos beys com STL',
    'folga crua ponta × track corrigida pela diferença média do estimador nos beys com STL que dividem peça com este (±0,3 mm)')),
});
