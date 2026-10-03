// claude---(dados-slice)
import { bey, fonte, mm } from '../../src/content/autoria.ts';

export default bey({
  id: 'storm-pegasus-105rf',
  nome: 'Storm Pegasus 105RF',
  sentido: 'direita',
  // claude---(janela-arcade) tipo oficial pela Beywiki (wikitext pela API do MediaWiki, 03-10-2026)
  tipo: 'ataque',
  fonteTipo: fonte('fandom', 'https://beyblade.fandom.com/wiki/Storm_Pegasus_105RF', 'Type=Attack (infobox; BB-28)'),
  pecas: { face: 'pegasus', clearWheel: 'pegasus', metalWheel: 'storm', track: '105', tip: 'rf' },
  alturaDaRoda: mm(15.0, fonte('stl', 'thingiverse 6543894 Storm_Pegasus.STL')),
});
