// claude---(leva-v2-a) ray-unicorno-d125cs-v2: o mesmo bey da v1 pelo STL do dono (Ray striker.stl (ikpoo), acervo/modelagem/ray-unicorno-d125cs-v2): entra
// como bey à parte, a v1 fica.
// Os corpos do STL são cópias das malhas do dump (acervo/modelagem/ray-unicorno-d125cs-v2/identificacao.json): a física reaproveita as peças da v1; só o visual
// muda.
// claude---(beys-novos)
import { bey, faixaMm, fonte } from '../../src/content/autoria.ts';

export default bey({
  id: 'ray-unicorno-d125cs-v2',
  nome: 'Ray Unicorno D125CS v2',
  sentido: 'direita',
  // claude---(janela-arcade) tipo oficial pela Beywiki (wikitext pela API do MediaWiki, 03-10-2026)
  tipo: 'ataque',
  fonteTipo: fonte('fandom', 'https://beyblade.fandom.com/wiki/Ray_Unicorno_D125CS', 'Type=Attack (infobox; página Ray Striker D125CS, BB-71)'),
  pecas: { face: 'unicorno-v2', clearWheel: 'unicorno', metalWheel: 'ray', track: 'd125', tip: 'cs' },
  alturaDaRoda: faixaMm(16.548, 16.788, fonte('stl', 'montagem do STL do dono (acervo/modelagem/ray-unicorno-d125cs-v2/medidas-montagem.json)',
    'menor fundo da roda a r ≥ 16 mm a 16,668 mm do fundo da ponta; a faixa é ±0,12 (a v1 usava uma estimativa)')),
});
