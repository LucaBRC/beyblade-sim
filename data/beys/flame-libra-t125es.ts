// claude---(dados-slice)
import { bey, fonte, mm } from '../../src/content/autoria.ts';

export default bey({
  id: 'flame-libra-t125es',
  nome: 'Flame Libra T125ES',
  sentido: 'direita',
  // claude---(janela-arcade) tipo oficial pela Beywiki (wikitext pela API do MediaWiki, 03-10-2026)
  tipo: 'stamina',
  fonteTipo: fonte('fandom', 'https://beyblade.fandom.com/wiki/Flame_Libra_T125ES', 'Type=Stamina (infobox; BB-48)'),
  pecas: { face: 'libra', clearWheel: 'libra', metalWheel: 'flame', track: 't125', tip: 'es' },
  alturaDaRoda: mm(18.0, fonte('stl', 'Flame_Libra.STL')),
});
