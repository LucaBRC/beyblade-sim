// claude---(beys-lote-a)
import { fonte, g, mm, track } from '../../../src/content/autoria.ts';

export default track({
  id: 'r145',
  nome: 'Spin Track Rubber 145',
  massa: g(
    4.7,
    fonte(
      'fandom', 'Spin Track - Rubber 145: https://beyblade.fandom.com/wiki/Spin_Track_-_Rubber_145',
      'Beywiki também dá 4,7 g (Metal_Fight_Beyblade_-_Track_List)'
    )
  ),
  geometria: 'tr-r145',
  // as 3 asas são de borracha dura (Fandom): o contorno gerado marca a borracha (malhaBorracha em pipeline/fontes.ts)
  altura: mm(
    14.5,
    fonte(
      'dump-3ds', 'TR_R145',
      'malha 14,47 mm; 14,5 vem da convenção do nome (Fandom e Beywiki não dão a altura). As asas são fixas na peça real (raio 19,98 mm na malha)'
    )
  ),
});
