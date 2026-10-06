// claude---(metal-b) Hell Kerbecs BD145EWD Blue Inferno (Takara Tomy, prêmio de sorteio (3000 unidades) em 2011, Blue Inferno Ver.; Hybrid Wheel
// System). Sem STL do bey montado.
// Massas (as das peças em data/parts): face 1,00 (regra do dono) + Energy Ring Kerbecs 3,50 + Fusion Wheel Hell 39,60 + Spin Track BD145 8,00 +
// Performance Tip EWD 1,20 = 53,30 g
import { bey, faixaMm, fonte } from '../../src/content/autoria.ts';

export default bey({
  id: 'hell-kerbecs-bd145ewd',
  nome: 'Hell Kerbecs BD145EWD Blue Inferno',
  sentido: 'direita',
  tipo: 'stamina',
  fonteTipo: fonte(
    'fandom', 'https://beyblade.fandom.com/wiki/Hell_Kerbecs_BD145EWD',
    'Type=Stamina, Face Bolt Kerbecs + Energy Ring Kerbecs + Fusion Wheel Hell + Spin Track BD145 + Performance Tip EWD (página do bey na Fandom, wikitext pela API do MediaWiki via curl em 06-10-2026)'
  ),
  pecas: { face: 'kerbecs', clearWheel: 'kerbecs', metalWheel: 'hades', track: 'bd145', tip: 'ewd' },
  // aproximação: sem STL do bey montado; hR pela conta crua ponta × track (17,92 mm) mais a diferença média do estimador nos beys com STL que dividem
  // peça com este (roda, track ou ponta; dif = hR do STL − estimado: evil-befall-uw145ewd:0,31): +0,31 mm, hR 18,22 mm
  alturaDaRoda: faixaMm(17.927, 18.517, fonte('estimativa', 'encaixe ponta × track dos beys com STL',
    'folga crua ponta × track corrigida pela diferença média do estimador nos beys com STL que dividem peça com este (±0,3 mm)')),
});
