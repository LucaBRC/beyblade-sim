// claude---(leva-v2-a) a face do vulcan-horuseus-145d-v2: a mesma malha e a mesma massa da face da v1 ('horuseus'), com id próprio para o bey v2 ter um
// conjunto de peças único (a Oficina acha o bey de fábrica pelas peças)
// claude---(beys-lote-b)
import { face, fonte, g } from '../../../src/content/autoria.ts';

export default face({
  id: 'horuseus-v2',
  nome: 'Face Bolt Horuseus (v2, STL do dono)',
  massa: g(1.11, fonte('fandom', 'Face Bolt - Horuseus: https://beyblade.fandom.com/wiki/Face_Bolt_-_Horuseus',
    'o infobox está vazio; o corpo da página dá 1,11 g, e a Beywiki (Vulcan_Horuseus_145D) também')),
  geometria: 'fo-horuseus-v2',
});
