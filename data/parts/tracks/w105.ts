// claude---(beys-novos)
import { fonte, g, mm, track } from '../../../src/content/autoria.ts';

export default track({
  id: 'w105',
  nome: 'Spin Track Wing 105',
  massa: g(
    1.1,
    fonte(
      'fandom', 'Spin Track - Wing 105: https://beyblade.fandom.com/wiki/Spin_Track_-_Wing_105', 'Beywiki dá 1,2 g (Galaxy_Pegasis_W105R²F); usado o do Fandom'
    )
  ),
  geometria: 'tr-w105',
  altura: mm(
    10.5,
    fonte(
      'dump-3ds', 'TR_W105',
      'malha 10,55 mm; 10,5 vem da convenção do nome (Fandom e Beywiki não dão a altura). As asas são rígidas (fixas também na peça real)'
    )
  ),
});
