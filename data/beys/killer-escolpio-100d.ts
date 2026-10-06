// claude---(metal-d) Killer Escolpio 100D (Takara Tomy BB-100, Random Booster Vol. 6 Killer Beafowl (2010); a Killer é a Evil do jogo; Hybrid Wheel
// System). Sem STL do bey montado. Combo oficial que fecha só com peças que o jogo já tinha (um dos 8 que a trilha metal-b deixou de fora).
// Massas (as das peças em data/parts): face 1,00 + Energy Ring Scorpio 2,50 + Fusion Wheel Evil 31,20 + Spin Track 100 1,00 + Performance Tip D 0,70
// = 36,40 g
import { bey, faixaMm, fonte } from '../../src/content/autoria.ts';

export default bey({
  id: 'killer-escolpio-100d',
  nome: 'Killer Escolpio 100D',
  sentido: 'direita',
  tipo: 'defesa',
  fonteTipo: fonte('fandom', 'https://beyblade.fandom.com/wiki/Killer_Escolpio_100D',
    'Type=Defense, Face Bolt Scorpio + Energy Ring Scorpio + Fusion Wheel Killer (a Evil do jogo) + Spin Track 100 + Performance Tip D (infobox da página do bey na Fandom, wikitext pela API do MediaWiki em 06-10-2026)'),
  pecas: { face: 'scorpio', clearWheel: 'scorpio', metalWheel: 'evil', track: '100', tip: 'd' },
  // aproximação: sem STL do bey montado; hR pela conta crua ponta × track (12,32 mm) mais a diferença média do estimador nos beys com STL que dividem
  // peça com este (roda, track ou ponta; dif = hR do STL − estimado: blitz-striker-100rsf:-2,26, evil-befall-uw145ewd:0,31, lightning-l-
  // drago-100hf:-0,89, proto-nemesis-ad145d:0,11): -0,68 mm, hR 11,63 mm
  alturaDaRoda: faixaMm(11.337, 11.927, fonte('estimativa', 'encaixe ponta × track dos beys com STL',
    'folga crua ponta × track corrigida pela diferença média do estimador nos beys com STL que dividem peça com este (±0,3 mm)')),
});
