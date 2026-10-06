// claude---(leva-estadios-dump)
import { estadio, faixaMm, fonte, num } from '../../src/content/autoria.ts';
import { CONTATO_BB10 } from './bb10.ts';

// Estádio bb_4 do dump do 3DS: tigela de Ø 330 mm (centro plano a 16,3 mm até r 95, lábio de 51,4 mm; profundidade 35,1 mm) com 4 bolsos redondos nas
// diagonais (piso a 57–71 mm, borda de 100 mm, r até 298 mm) e 4 vãos nos eixos. O mapa é 2,5D: o `medirParede` mede a parede dos bolsos (interno Ø 391,5 mm,
// externo Ø 594,5 mm, anel em r 246,5), então as 4 saídas saem com 44,5° em 0°, 90°, 180°, 270° e o raio de fora vai a 303,6 mm: quem passa o lábio pelo vão
// cai
// até a mesa (y = 0) e só conta saída depois dos bolsos. Provável Beystadium Wide Square Type (BB-33: 4 saídas, sem Tornado Ridge, depressão no centro), mas
// nenhuma fonte liga o bb_4 a ele: nome real não achado. A variante `dump-bb4-sem-bolsos` mede só a tigela (ring-out no lábio, 190,8 mm).
export default estadio({
  id: 'dump-bb4',
  nome: 'Quatro bolsos (3DS bb_4)',
  alturas: 'dump-bb4',
  // a mesma escala do bb10 (bb_1 do mesmo dump): 1 unidade do OBJ = 1 mm real, sem fator (pipeline/alturas-bb10.ts, "estadio-real")
  escala: num(1.0, fonte('dump-3ds', 'bb_4', 'dump em mm reais, a mesma escala do bb_1 (BB-10); ver pipeline/estadios-dump.ts')),
  margemFora: faixaMm(2.8, 10, fonte('design', 'a mesma margem do BB-10: arcade, além da parede até contar como fora', 'a regra real é o bey sair do estádio')),
  // piso e parede de plástico (ABS do brinquedo): o contato do BB-10, sem o atrito calibrado dele (a calibração é só das chaves estadios.bb10.*)
  contato: CONTATO_BB10,
});
