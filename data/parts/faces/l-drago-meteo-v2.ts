// claude---(leva-v2-a) a face do meteo-l-drago-lw105lf-v2: a mesma malha e a mesma massa da face da v1 ('l-drago'), com id próprio para o bey v2 ter um
// conjunto de peças único (a Oficina acha o bey de fábrica pelas peças)
// claude---(dados-slice)
import { face, fonte, g } from '../../../src/content/autoria.ts';

export default face({
  id: 'l-drago-meteo-v2',
  nome: 'Face Bolt L-Drago II (v2, STL do dono)',
  massa: g(1.0, fonte('fandom', 'Face Bolt L-Drago II: https://beyblade.fandom.com/wiki/Face_Bolt_-_L-Drago_II')),
  geometria: 'fo-l-drago-meteo-v2',
});
