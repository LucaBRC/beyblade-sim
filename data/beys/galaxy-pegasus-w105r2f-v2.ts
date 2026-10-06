// claude---(leva-v2-a) galaxy-pegasus-w105r2f-v2: o mesmo bey da v1 pelo STL do dono (Galaxy pegasus.stl (ikpoo), acervo/modelagem/galaxy-pegasus-w105r2f-v2):
// entra como bey à parte, a v1 fica.
// Os corpos do STL são cópias das malhas do dump (acervo/modelagem/galaxy-pegasus-w105r2f-v2/identificacao.json): a física reaproveita as peças da v1; só o
// visual muda.
// claude---(beys-novos)
import { bey, faixaMm, fonte } from '../../src/content/autoria.ts';

export default bey({
  id: 'galaxy-pegasus-w105r2f-v2',
  nome: 'Galaxy Pegasus W105R2F v2',
  sentido: 'direita',
  // claude---(janela-arcade) tipo oficial pela Beywiki (wikitext pela API do MediaWiki, 03-10-2026)
  tipo: 'ataque',
  fonteTipo: fonte('fandom', 'https://beyblade.fandom.com/wiki/Galaxy_Pegasus_W105R2F', 'Type=Attack (infobox)'),
  pecas: { face: 'pegasus-galaxy-v2', clearWheel: 'pegasus-ii', metalWheel: 'galaxy', track: 'w105', tip: 'r2f' },
  alturaDaRoda: faixaMm(12.952, 13.192, fonte('stl', 'montagem do STL do dono (acervo/modelagem/galaxy-pegasus-w105r2f-v2/medidas-montagem.json)',
    'menor fundo da roda a r ≥ 16 mm a 13,072 mm do fundo da ponta; a faixa é ±0,12 (a v1 usava uma estimativa)')),
});
