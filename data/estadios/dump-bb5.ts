// claude---(leva-estadios-dump)
import { estadio, faixaMm, fonte, num } from '../../src/content/autoria.ts';
import { CONTATO_BB10 } from './bb10.ts';

// Estádio bb_5 do dump do 3DS (BB_5): tigela redonda de Ø 330 mm (centro plano a 16,3 mm, lábio de 51,4 mm; profundidade 35,1 mm), 3 paredes-bumper de 88 mm
// (60° cada, em 60–120°, 180–240° e 300–360°) e a base redonda de Ø 408 mm. O flipper (`bb_5_flipper`, a peça móvel do jogo) entra FIXO, na pose da malha:
// deitado sob o chão (topo a 15,0 mm contra 16,3 mm do piso), então o mapa fica idêntico ao sem ele. O mapa é 2,5D: a parte de dentro do bumper (r 154–166 mm,
// y 52–88, suspensa 18 mm sobre a rampa) vira coluna cheia, e a parede medida começa em r 153,9 mm (Ø interno 307,8 mm); a borda de 51,4 mm passa de 50% da
// parede, então o `compilarArena` mede 0 saídas apesar dos 3 vãos (só o raio de fora, 202,4 mm, vale). Nome real não achado (ver dump-bb2).
export default estadio({
  id: 'dump-bb5',
  nome: 'Redondo com flipper (3DS bb_5)',
  alturas: 'dump-bb5',
  // a mesma escala do bb10 (bb_1 do mesmo dump): 1 unidade do OBJ = 1 mm real, sem fator (pipeline/alturas-bb10.ts, "estadio-real")
  escala: num(1.0, fonte('dump-3ds', 'bb_5', 'dump em mm reais, a mesma escala do bb_1 (BB-10); ver pipeline/estadios-dump.ts')),
  margemFora: faixaMm(2.8, 10, fonte('design', 'a mesma margem do BB-10: arcade, além da parede até contar como fora', 'a regra real é o bey sair do estádio')),
  // piso e parede de plástico (ABS do brinquedo): o contato do BB-10, sem o atrito calibrado dele (a calibração é só das chaves estadios.bb10.*)
  contato: CONTATO_BB10,
});
