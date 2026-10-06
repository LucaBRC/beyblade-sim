// claude---(leva-v2-a) a face do ray-unicorno-d125cs-v2: a mesma malha e a mesma massa da face da v1 ('unicorno'), com id próprio para o bey v2 ter um conjunto
// de peças único (a Oficina acha o bey de fábrica pelas peças)
// claude---(beys-novos)
import { face, fonte, g } from '../../../src/content/autoria.ts';

export default face({
  id: 'unicorno-v2',
  nome: 'Face Bolt Unicorno (Striker I) (v2, STL do dono)',
  massa: g(
    1.0, fonte('fandom', 'Face Bolt - Striker I: https://beyblade.fandom.com/wiki/Face_Bolt_-_Striker_I', 'Unicorno é o nome japonês; malha FO_Striker_baku')
  ),
  geometria: 'fo-unicorno-v2',
});
