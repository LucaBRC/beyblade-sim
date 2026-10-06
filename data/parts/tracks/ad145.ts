// claude---(beys-lote-b)
import { fonte, g, mm, track } from '../../../src/content/autoria.ts';

export default track({
  id: 'ad145',
  nome: 'Spin Track Armor Defense 145',
  massa: g(
    2.8,
    fonte(
      'fandom', 'Spin Track - Armor Defense 145: https://beyblade.fandom.com/wiki/Spin_Track_-_Armor_Defense_145',
      'Beywiki também dá 2,8 g (Gravity_Perseus_AD145WD)'
    )
  ),
  geometria: 'tr-ad145',
  altura: mm(14.5, fonte('beywiki', 'Gravity_Perseus_AD145WD: http://wiki.worldbeyblade.org/index.php?title=Gravity_Perseus_AD145WD',
    'Full Height 14,50 mm; malha TR_AD145 14,50 mm. Peça rígida na pose da malha (raio 13,92 mm; Beywiki: Full Width 28 mm): o sim não tem grau de liberdade interno')),
});
