// claude---(leva-estadios-dump)
import { estadio, faixaMm, fonte, num } from '../../src/content/autoria.ts';
import { CONTATO_BB10 } from './bb10.ts';

// Estádio bb_3 do dump do 3DS: o bb_2 com uma gaiola (textura `kanaami01`, "rede de metal") em r 173,5 mm (y 49–94 mm) e dois anéis de moldura (r 172–176 mm,
// y 48–52 e 92–96 mm): fecha o anel inteiro, então não há saída (0 medidas; o ring-out só passa por cima da parede de 96,4 mm). A gaiola entra como sólida
// (a malha é um cilindro fechado; o que a rede deixa passar não se lê no mapa) e com o mesmo contato plástico do estádio: o contrato do estádio tem um
// contato só, e a rede de metal é uma faixa fina logo em cima da parede. Ø da tigela 329,9 mm, profundidade 45,3 mm. A malha oculta (mesh6, cilindro de
// colisão) fica fora.
// Nome real não achado (ver dump-bb2).
export default estadio({
  id: 'dump-bb3',
  nome: 'Hexágono com gaiola (3DS bb_3)',
  alturas: 'dump-bb3',
  // a mesma escala do bb10 (bb_1 do mesmo dump): 1 unidade do OBJ = 1 mm real, sem fator (pipeline/alturas-bb10.ts, "estadio-real")
  escala: num(1.0, fonte('dump-3ds', 'bb_3', 'dump em mm reais, a mesma escala do bb_1 (BB-10); ver pipeline/estadios-dump.ts')),
  margemFora: faixaMm(2.8, 10, fonte('design', 'a mesma margem do BB-10: arcade, além da parede até contar como fora', 'a regra real é o bey sair do estádio')),
  // piso e parede de plástico (ABS do brinquedo): o contato do BB-10, sem o atrito calibrado dele (a calibração é só das chaves estadios.bb10.*)
  contato: CONTATO_BB10,
});
