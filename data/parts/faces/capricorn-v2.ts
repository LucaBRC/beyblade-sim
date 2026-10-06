// claude---(leva-v2-a) a face do storm-capricorn-m145q-v2: a mesma malha e a mesma massa da face da v1 ('capricorn'), com id próprio para o bey v2 ter um
// conjunto de peças único (a Oficina acha o bey de fábrica pelas peças)
// claude---(beys-lote-a)
import { face, fonte, g } from '../../../src/content/autoria.ts';

export default face({
  id: 'capricorn-v2',
  nome: 'Face Bolt Capricorn (v2, STL do dono)',
  massa: g(
    1.0, fonte('fandom', 'Face Bolt - Capricorn: https://beyblade.fandom.com/wiki/Face_Bolt_-_Capricorn', 'Beywiki (Storm_Capricorne_M145Q) não dá o peso')
  ),
  geometria: 'fo-capricorn-v2',
});
