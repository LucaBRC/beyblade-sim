// claude---(metal-d) Evil Kerbecs 230XF (Hasbro B-140, Rex Wreck Attack 2-Pack (Metal Masters, 2012); a Evil é a Killer da Takara Tomy; Hybrid Wheel
// System). Sem STL do bey montado. Combo oficial que fecha só com peças que o jogo já tinha (um dos 8 que a trilha metal-b deixou de fora).
// Massas (as das peças em data/parts): face 1,00 + Energy Ring Kerbecs 3,50 + Fusion Wheel Evil 31,20 + Spin Track 230 4,10 + Performance Tip XF 0,68
// = 40,48 g
import { bey, faixaMm, fonte } from '../../src/content/autoria.ts';

export default bey({
  id: 'evil-kerbecs-230xf',
  nome: 'Evil Kerbecs 230XF',
  sentido: 'direita',
  tipo: 'equilibrio',
  fonteTipo: fonte('fandom', 'https://beyblade.fandom.com/wiki/Evil_Kerbecs_230XF',
    'Type=Balance, Face Bolt Kerbecs + Energy Ring Kerbecs + Fusion Wheel Evil + Spin Track 230 + Performance Tip XF (infobox da página do bey na Fandom, wikitext pela API do MediaWiki em 06-10-2026)'),
  pecas: { face: 'kerbecs', clearWheel: 'kerbecs', metalWheel: 'evil', track: '230', tip: 'xf' },
  // aproximação: sem STL do bey montado; hR pela conta crua ponta × track (23,16 mm) mais a diferença média do estimador nos beys com STL que dividem
  // peça com este (roda, track ou ponta; dif = hR do STL − estimado: duo-uranus-230wd:0,61, evil-befall-uw145ewd:0,31, flame-byxis-230wd:-1,15,
  // flash-sagittario-230wd:-3,10, mercury-anubis-85xf:1,24, omega-dragonis-85xf:-2,25): -0,72 mm, hR 22,44 mm
  // faixa de ±2,4 mm (e não ±0,3): os vizinhos com STL se espalham de -3,10 a +1,24 mm (4,3 mm), e a faixa cobre todos em volta do hR
  alturaDaRoda: faixaMm(20.041, 24.841, fonte('estimativa', 'encaixe ponta × track dos beys com STL',
    'folga crua ponta × track corrigida pela diferença média dos vizinhos com STL; faixa de ±2,4 mm para cobrir a dispersão deles')),
});
