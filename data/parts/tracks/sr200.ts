// claude---(leva-thingiverse)
import { fonte, g, mm, track } from '../../../src/content/autoria.ts';

export default track({
  id: 'sr200',
  nome: 'Spin Track SR200 (Stamina Ring 200, Shogun Steel)',
  massa: g(
    3.3,
    fonte(
      'fandom', 'https://beyblade.fandom.com/wiki/Spin_Track_-_Stamina_Ring_200',
      'Weight=3.3 grams (wikitext pela API do MediaWiki, 06-10-2026); Synchrome System, vem no Berserker Behemoth SR200BWD'
    )
  ),
  geometria: 'tr-sr200',
  // a malha do luanste (SR200.stl, Thingiverse 7138790): altura 19,972 mm (Fandom: 20,00); largura 27,73 mm contra os 26,5 mm da Fandom (+4,6%): a escala não
  // foi mexida
  altura: mm(
    20.0,
    fonte(
      'fandom', 'https://beyblade.fandom.com/wiki/Spin_Track_-_Stamina_Ring_200',
      'Height 20.00 mm; malha 19,972 mm; Full Width 26,5 mm (malha 27,73); Core Width 10,0 mm'
    )
  ),
});
