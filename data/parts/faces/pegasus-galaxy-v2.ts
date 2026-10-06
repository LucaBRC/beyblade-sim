// claude---(leva-v2-a) a face do galaxy-pegasus-w105r2f-v2: a mesma malha e a mesma massa da face da v1 ('pegasus'), com id próprio para o bey v2 ter um
// conjunto de peças único (a Oficina acha o bey de fábrica pelas peças)
// claude---(dados-slice)
import { face, fonte, g } from '../../../src/content/autoria.ts';

export default face({
  id: 'pegasus-galaxy-v2',
  nome: 'Face Bolt Pegasus I (v2, STL do dono)',
  massa: g(1.0, fonte('fandom', 'Face Bolt Pegasus I: https://beyblade.fandom.com/wiki/Face_Bolt_-_Pegasus_I')),
  geometria: 'fo-pegasus-galaxy-v2',
});
