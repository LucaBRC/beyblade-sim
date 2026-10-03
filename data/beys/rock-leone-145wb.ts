// claude---(dados-slice)
import { bey, faixaMm, fonte } from '../../src/content/autoria.ts';

export default bey({
  id: 'rock-leone-145wb',
  nome: 'Rock Leone 145WB',
  sentido: 'direita',
  // claude---(janela-arcade) tipo oficial pela Beywiki (wikitext pela API do MediaWiki, 03-10-2026)
  tipo: 'defesa',
  fonteTipo: fonte('fandom', 'https://beyblade.fandom.com/wiki/Rock_Leone_145WB', 'Type=Defense (infobox)'),
  pecas: { face: 'leone', clearWheel: 'leone', metalWheel: 'rock', track: '145', tip: 'wb' },
  alturaDaRoda: faixaMm(14.5, 17.0, fonte('stl', 'Rock_Leone.STL', 'dá 14,5; o 145 sugere ~17')),
});
