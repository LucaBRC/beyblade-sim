// claude---(beys-lote-a)
import { fonte, g, mm, track } from '../../../src/content/autoria.ts';

export default track({
  id: 'ed145',
  nome: 'Spin Track Eternal Defense 145',
  massa: g(
    3.6,
    fonte(
      'fandom', 'Spin Track - Eternal Defense 145: https://beyblade.fandom.com/wiki/Spin_Track_-_Eternal_Defense_145',
      'Beywiki também dá 3,6 g (Clay_Aries_ED145B)'
    )
  ),
  geometria: 'tr-ed145',
  altura: mm(14.5, fonte('beywiki', 'Clay_Aries_ED145B: http://wiki.worldbeyblade.org/index.php?title=Clay_Aries_ED145B',
    'Full Height 14,50 mm; malha TR_ED145 14,53 mm. As 3 asas giram soltas na peça real (Fandom e Beywiki); aqui ficam RÍGIDAS (raio 19,93 mm na malha; Beywiki: Full Width 39,5 mm): o sim não tem grau de liberdade interno')),
});
