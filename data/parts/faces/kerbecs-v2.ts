// claude---(leva-v2-a) a face do hades-kerbecs-bd145ds-v2: a mesma malha e a mesma massa da face da v1 ('kerbecs'), com id próprio para o bey v2 ter um
// conjunto de peças único (a Oficina acha o bey de fábrica pelas peças)
// claude---(beys-lote-b)
import { face, fonte, g } from '../../../src/content/autoria.ts';

export default face({
  id: 'kerbecs-v2',
  nome: 'Face Bolt Kerbecs (v2, STL do dono)',
  massa: g(
    1.0, fonte('fandom', 'Face Bolt - Kerbecs: https://beyblade.fandom.com/wiki/Face_Bolt_-_Kerbecs', 'Beywiki (Hell_Kerbecs_BD145DS) sem peso da face')
  ),
  geometria: 'fo-kerbecs-v2',
});
