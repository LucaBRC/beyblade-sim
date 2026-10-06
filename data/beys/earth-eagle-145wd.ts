// claude---(earth-eagle)
import { bey, faixaMm, fonte } from '../../src/content/autoria.ts';

export default bey({
  id: 'earth-eagle-145wd',
  nome: 'Earth Eagle 145WD',
  sentido: 'direita',
  // claude---(janela-arcade) tipo oficial pela Beywiki (wikitext pela API do MediaWiki, 03-10-2026)
  tipo: 'equilibrio',
  fonteTipo: fonte(
    'fandom', 'https://beyblade.fandom.com/wiki/Earth_Eagle_145WD',
    'Type = Balance (infobox; Earth Aquila 145WD, BB-47); a página nota que ele tem números de Stamina'
  ),
  pecas: { face: 'eagle', clearWheel: 'eagle', metalWheel: 'earth', track: '145', tip: 'wd' },
  // sem STL do bey montado: o hR que põe a ponta dentro do track tanto quanto nos 3 beys com STL
  alturaDaRoda: faixaMm(14.89, 15.49, fonte('estimativa', 'encaixe ponta × track dos beys com STL',
    'folga crua ponta × track (a conta do tests/content/pilha-bey.test.ts) de −3,10 (Storm, hR 15,0) a −3,69 mm (Rock no 14,5 do STL; Flame −3,44 no 18,0): o hR que dá essa folga com as malhas deste bey (WD × 145: −3,59 mm no hR 15,0)')),
});
