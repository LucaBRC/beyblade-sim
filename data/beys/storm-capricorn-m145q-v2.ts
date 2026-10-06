// claude---(leva-v2-a) storm-capricorn-m145q-v2: o mesmo bey da v1 pelo STL do dono (Storm capricorn.stl, acervo/modelagem/storm-capricorn-m145q-v2): entra
// como bey à parte, a v1 fica.
// Os corpos do STL são cópias das malhas do dump (acervo/modelagem/storm-capricorn-m145q-v2/identificacao.json): a física reaproveita as peças da v1; só o
// visual muda.
// claude---(beys-lote-a)
// tipo oficial: ataque (http://wiki.worldbeyblade.org/index.php?title=Storm_Capricorne_M145Q, "beyblade type = Attack")
import { bey, faixaMm, fonte } from '../../src/content/autoria.ts';

export default bey({
  id: 'storm-capricorn-m145q-v2',
  nome: 'Storm Capricorn M145Q v2',
  sentido: 'direita',
  // claude---(janela-arcade) tipo oficial pela Beywiki (wikitext pela API do MediaWiki, 03-10-2026)
  tipo: 'ataque',
  fonteTipo: fonte('fandom', 'https://beyblade.fandom.com/wiki/Storm_Capricorn_M145Q', 'Type=Attack (infobox)'),
  // aproximação: simétrico (o M145 e a Q são excêntricos na peça real; ver data/parts/tracks/m145.ts e data/parts/tips/q.ts)
  pecas: { face: 'capricorn-v2', clearWheel: 'capricorn', metalWheel: 'storm', track: 'm145', tip: 'q' },
  alturaDaRoda: faixaMm(17.247, 17.487, fonte('stl', 'montagem do STL do dono (acervo/modelagem/storm-capricorn-m145q-v2/medidas-montagem.json)',
    'menor fundo da roda a r ≥ 16 mm a 17,367 mm do fundo da ponta; a faixa é ±0,12 (a v1 usava uma estimativa)')),
});
