// claude---(leva-estadios-dump)
import { estadio, faixaMm, fonte, num } from '../../src/content/autoria.ts';
import { CONTATO_BB10 } from './bb10.ts';

// O bb_4 do dump do 3DS sem os 4 bolsos (variante de teste, tecla E): só a tigela de Ø 330 mm e o lábio plano de 51,4 mm até r 185 mm, sem parede e sem saída.
// Interno Ø 313,9 mm e externo Ø 368,9 mm medidos no mapa, raio de fora 190,8 mm: o ring-out acontece no lábio, não 100 mm depois dele (dump-bb4).
export default estadio({
  id: 'dump-bb4-sem-bolsos',
  nome: 'Tigela sem bolsos (3DS bb_4)',
  alturas: 'dump-bb4-sem-bolsos',
  // a mesma escala do bb10 (bb_1 do mesmo dump): 1 unidade do OBJ = 1 mm real, sem fator (pipeline/alturas-bb10.ts, "estadio-real")
  escala: num(1.0, fonte('dump-3ds', 'bb_4', 'dump em mm reais, a mesma escala do bb_1 (BB-10); ver pipeline/estadios-dump.ts')),
  margemFora: faixaMm(2.8, 10, fonte('design', 'a mesma margem do BB-10: arcade, além da parede até contar como fora', 'a regra real é o bey sair do estádio')),
  // piso e parede de plástico (ABS do brinquedo): o contato do BB-10, sem o atrito calibrado dele (a calibração é só das chaves estadios.bb10.*)
  contato: CONTATO_BB10,
});
