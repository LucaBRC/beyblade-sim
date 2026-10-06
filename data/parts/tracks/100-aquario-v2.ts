// claude---(leva-v2-a)
import { fonte, g, mm, track } from '../../../src/content/autoria.ts';

export default track({
  id: '100-aquario-v2',
  nome: 'Spin Track 100 (v2, do STL do Aquario)',
  massa: g(
    1.0, fonte('fandom', 'Spin Track - 100: https://beyblade.fandom.com/wiki/Spin_Track_-_100', 'a mesma massa da peça da v1 (1,0 g, também na Beywiki)')
  ),
  geometria: 'tr-100-aquario-v2',
  altura: mm(
    9.994, fonte('stl', 'STL do dono (acervo/modelagem/fisica/storm-aquario-100hf-s-v2/tr-100-aquario-v2--plastico.stl)', 'malha 9,994 mm; a do dump tem 10,00')
  ),
});
