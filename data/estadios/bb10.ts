// claude---(dados-slice)
import { estadio, fonte, mm, num } from '../../src/content/autoria.ts';

export default estadio({
  id: 'bb10',
  nome: 'BB-10 Attack Type',
  alturas: 'bb10',
  escala: num(1.0, fonte('dump-3ds', 'bb_1', 'Beywiki diz 340 mm; tigela do dump = 330 mm; a conferir')),
  // claude---(content-1b)
  raioFora: mm(185, fonte('dump-3ds', 'parede externa de 357 mm de diâmetro + margem')),
});
