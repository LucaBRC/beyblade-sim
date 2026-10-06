// claude---(leva-v2-a) meteo-l-drago-lw105lf-v2: o mesmo bey da v1 pelo STL do dono (Meteor L Drago.stl (ikpoo), acervo/modelagem/meteo-l-drago-lw105lf-v2):
// entra como bey à parte, a v1 fica.
// Os corpos do STL são cópias das malhas do dump (acervo/modelagem/meteo-l-drago-lw105lf-v2/identificacao.json): a física reaproveita as peças da v1; só o
// visual muda.
// claude---(dados-slice)
import { bey, faixaMm, fonte } from '../../src/content/autoria.ts';

export default bey({
  id: 'meteo-l-drago-lw105lf-v2',
  nome: 'Meteo L-Drago LW105LF v2',
  sentido: 'esquerda',
  // claude---(janela-arcade) tipo oficial pela Beywiki (wikitext pela API do MediaWiki, 03-10-2026)
  tipo: 'ataque',
  fonteTipo: fonte('fandom', 'https://beyblade.fandom.com/wiki/Meteo_L-Drago_LW105LF', 'Type=Attack (infobox)'),
  pecas: { face: 'l-drago-meteo-v2', clearWheel: 'l-drago-ii', metalWheel: 'meteo', track: 'lw105', tip: 'lf' },
  alturaDaRoda: faixaMm(11.828, 12.068, fonte('stl', 'montagem do STL do dono (acervo/modelagem/meteo-l-drago-lw105lf-v2/medidas-montagem.json)',
    'menor fundo da roda a r ≥ 16 mm a 11,948 mm do fundo da ponta; a faixa é ±0,12 (a v1 usava uma estimativa)')),
});
