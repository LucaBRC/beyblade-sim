// claude---(leva-estadios-dump)
import { estadio, faixaMm, fonte, num } from '../../src/content/autoria.ts';
import { CONTATO_BB10 } from './bb10.ts';

// Estádio bb_2 do dump do 3DS (Beyblade: Evolution, "Metal Fight Beyblade 4D×ZeroG Ultimate Tournament"): o hexágono do bb_1 (BB-10) com a tigela
// côncava e lisa, sem o disco plano: centro a 1,07 mm e lábio a 46,4 mm (profundidade 45,3 mm, contra 35,0 mm do bb_1). Mesmas 3 paredes de 96,4 mm e
// 3 saídas de 66° (34°, 146°, 270°). Ø da tigela 329,9 mm (medido no mapa), base hexagonal de 446 mm entre vértices. Sem crista nem bacia (o mapa do dump não
// tem).
// Nome real não achado: a Beywiki só diz "Normal Stadium" para o jogo (o bb_1); os outros não têm nome em fonte aberta.
export default estadio({
  id: 'dump-bb2',
  nome: 'Hexágono liso (3DS bb_2)',
  alturas: 'dump-bb2',
  // a mesma escala do bb10 (bb_1 do mesmo dump): 1 unidade do OBJ = 1 mm real, sem fator (pipeline/alturas-bb10.ts, "estadio-real")
  escala: num(1.0, fonte('dump-3ds', 'bb_2', 'dump em mm reais, a mesma escala do bb_1 (BB-10); ver pipeline/estadios-dump.ts')),
  margemFora: faixaMm(2.8, 10, fonte('design', 'a mesma margem do BB-10: arcade, além da parede até contar como fora', 'a regra real é o bey sair do estádio')),
  // piso e parede de plástico (ABS do brinquedo): o contato do BB-10, sem o atrito calibrado dele (a calibração é só das chaves estadios.bb10.*)
  contato: CONTATO_BB10,
});
