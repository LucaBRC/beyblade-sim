// claude---(leva-v2-a) a face do gravity-destroyer-ad145wd-v2: a mesma malha e a mesma massa da face da v1 ('destroyer'), com id próprio para o bey v2 ter um
// conjunto de peças único (a Oficina acha o bey de fábrica pelas peças)
// claude---(beys-lote-b)
import { face, fonte, g } from '../../../src/content/autoria.ts';

export default face({
  id: 'destroyer-v2',
  nome: 'Face Bolt Destroyer (Perseus) (v2, STL do dono)',
  massa: g(
    1.0, fonte('fandom', 'Face Bolt - Destroyer: https://beyblade.fandom.com/wiki/Face_Bolt_-_Destroyer', 'Beywiki (Gravity_Perseus_AD145WD) sem peso da face')
  ),
  geometria: 'fo-destroyer-v2',
});
