// claude---(leva-estadios-dump)
import { estadio, faixaMm, fonte, num } from '../../src/content/autoria.ts';
import { CONTATO_BB10 } from './bb10.ts';

// Estádio bb_6 do dump do 3DS: octógono (base de 493 mm entre vértices, texturas `fire*`) sem paredes: tigela lisa de Ø 330 mm (centro a 1,2 mm, lábio e
// patamar
// planos a 46,5 mm até r ~215; profundidade 45,3 mm). Sem parede, o `medirParede` acha o patamar (interno Ø 316,4 mm, externo Ø 450,8 mm): 0 saídas e raio de
// fora 231,8 mm (ring-out ao sair do patamar). Fora do mapa: as 4 manchas `fire01` na rampa (+2 mm), a faixa de luz `light03` e os parafusos. Nome real não
// achado (ver dump-bb2).
export default estadio({
  id: 'dump-bb6',
  nome: 'Octógono de fogo (3DS bb_6)',
  alturas: 'dump-bb6',
  // a mesma escala do bb10 (bb_1 do mesmo dump): 1 unidade do OBJ = 1 mm real, sem fator (pipeline/alturas-bb10.ts, "estadio-real")
  escala: num(1.0, fonte('dump-3ds', 'bb_6', 'dump em mm reais, a mesma escala do bb_1 (BB-10); ver pipeline/estadios-dump.ts')),
  margemFora: faixaMm(2.8, 10, fonte('design', 'a mesma margem do BB-10: arcade, além da parede até contar como fora', 'a regra real é o bey sair do estádio')),
  // piso e parede de plástico (ABS do brinquedo): o contato do BB-10, sem o atrito calibrado dele (a calibração é só das chaves estadios.bb10.*)
  contato: CONTATO_BB10,
});
