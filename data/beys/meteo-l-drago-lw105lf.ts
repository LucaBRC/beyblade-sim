// claude---(dados-slice)
import { bey, faixaMm, fonte } from '../../src/content/autoria.ts';

export default bey({
  id: 'meteo-l-drago-lw105lf',
  nome: 'Meteo L-Drago LW105LF',
  sentido: 'esquerda',
  // claude---(janela-arcade) tipo oficial pela Beywiki (wikitext pela API do MediaWiki, 03-10-2026)
  tipo: 'ataque',
  fonteTipo: fonte('fandom', 'https://beyblade.fandom.com/wiki/Meteo_L-Drago_LW105LF', 'Type=Attack (infobox)'),
  pecas: { face: 'l-drago', clearWheel: 'l-drago-ii', metalWheel: 'meteo', track: 'lw105', tip: 'lf' },
  alturaDaRoda: faixaMm(14.5, 15.5, fonte('estimativa', 'sem STL; igual ao Storm')),
});
