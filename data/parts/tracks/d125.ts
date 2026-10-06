// claude---(beys-novos)
import { fonte, g, mm, track } from '../../../src/content/autoria.ts';

export default track({
  id: 'd125',
  nome: 'Spin Track Defense 125',
  massa: g(
    1.7, fonte('fandom', 'Spin Track - Defense 125: https://beyblade.fandom.com/wiki/Spin_Track_-_Defense_125', 'Beywiki também dá 1,7 g (Ray_Unicorno_D125CS)')
  ),
  geometria: 'tr-d125',
  altura: mm(
    12.5,
    fonte(
      'beywiki', 'Ray_Unicorno_D125CS: http://wiki.worldbeyblade.org/index.php?title=Ray_Unicorno_D125CS',
      'Full Height 12,50 mm; malha TR_D125 12,53 mm. O anel (disco) fica RÍGIDO: o sim não tem grau de liberdade interno'
    )
  ),
});
