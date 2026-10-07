// claude---(metal-b) Fang Leone W105R2F Burning Claw (Takara Tomy, edição limitada de 17-09-2011, Burning Claw Ver.; 4D System). Sem STL do bey
// montado.
// Edição limitada: a cor vem das fotos da Fandom (Bb106 wbba2.jpg e Fang Leone Faces.jpg), ver pipeline/blender/paleta_metal_b.py.
// Massas (as das peças em data/parts): face 1,00 (regra do dono) + Energy Ring Leone II 3,00 + Fusion Wheel Fang 39,20 + Spin Track Wing 105 1,10 +
// Performance Tip Right Rubber Flat 0,80 = 45,10 g
import { bey, faixaMm, fonte } from '../../src/content/autoria.ts';

export default bey({
  id: 'fang-leone-w105r2f',
  nome: 'Fang Leone W105R2F Burning Claw',
  sentido: 'direita',
  tipo: 'ataque',
  fonteTipo: fonte(
    'fandom', 'https://beyblade.fandom.com/wiki/Fang_Leone_W105R²F',
    'Type=Attack, Face Bolt Leone II + Energy Ring Leone II + Fusion Wheel Fang + Spin Track Wing 105 + Performance Tip Right Rubber Flat (página do bey na Fandom, wikitext pela API do MediaWiki via curl em 06-10-2026)'
  ),
  pecas: { face: 'leone-ii', clearWheel: 'leone-ii', metalWheel: 'fang', track: 'w105', tip: 'r2f' },
  // aproximação: sem STL do bey montado; hR pela conta crua ponta × track (15,17 mm) mais a diferença média do estimador nos beys com STL que dividem
  // peça com este (roda, track ou ponta; dif = hR do STL − estimado: galaxy-pegasus-w105r2f-v2:−1,96): −1,96 mm, hR 13,20 mm
  alturaDaRoda: faixaMm(12.907, 13.497, fonte('estimativa', 'encaixe ponta × track dos beys com STL',
    'folga crua ponta × track corrigida pela diferença média do estimador nos beys com STL que dividem peça com este (±0,3 mm)')),
  // claude---(modos-malhas) a mesma roda Fang do 130W2D: Defense (pose da malha) e Counter (frame virado); fonte e aproximação no fang-leone-130w2d.ts
  // claude---(modos-ui) `descricao` de cada modo: o que muda na peça e o efeito declarado (aviso da tecla K e title do chip na seleção)
  modos: [
    { id: 'defesa', nome: 'Defesa', descricao: 'Frame com o lado oco para baixo: contatos arredondados.' },
    { id: 'counter', nome: 'Counter', geometriaDaRoda: 'mw-fang-counter',
      descricao: 'Frame virado, lado oco para cima: garras à mostra. Na peça real: ataque Smash.' },
  ],
});
