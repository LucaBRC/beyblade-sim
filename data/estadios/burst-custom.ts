// claude---(leva-estadios-outros)
import { estadio, faixaMm, fonte, num } from '../../src/content/autoria.ts';
import { CONTATO_BB10 } from './bb10.ts';

// Tinkercad do dono (tinker.obj + obj.mtl, 10.223 vértices): 2 objetos (obj_0, obj_1) e 5 grupos de cor, não os 7 do censo; a placa de 200 mm tem 4 abas de
// canto (group_0_12568524,
// z 1 a 7 mm, fora da tigela) que ficam de fora. A tigela tem Ø ~173 mm e 3 arcos de parede de comprimentos 106, 67 e 62 mm (vãos de 100, 82 e 98 mm): não é
// cópia do B-09 (3 paredes de
// 18 cm e 3 saídas de 16 cm). Escala 1,86 = 372 ÷ 200 (Burst Standard Type: 37,2 cm com as barreiras, WBO; ~41 cm na Beyblade Wiki, o que daria 2,05): a tigela
// vai a Ø ~320 mm.
// Medido (com a escala): centro a 2,5 mm, lábio a 15,9 (fundo 13,4), topo a 33,5 mm, Ø interno 276,6 (o anel dos arcos) e externo 334,2 mm, raio de fora 173,5
// mm, 0 saídas (o aro da tigela
// fica a 66% do topo). A tigela é rasa e os arcos baixos: o duelo termina por ring-out em 0,2 s (também com 1,19 vezes a escala).
// "Lábio" = menor altura nos ângulos a r = interno + 3 mm (a plataforma depois da parede; no bb10 dá 46,3 mm, o lábio da tabela do dump); fundo = lábio −
// centro.
export default estadio({
  id: 'burst-custom',
  nome: 'Burst custom (Tinkercad do dono)',
  alturas: 'burst-custom',
  escala: num(1.0, fonte('stl', 'assets-usuario/downloads-2026-10-03/Custom BeyBlade Burst Stadium/tinker.obj', 'mapa em mm reais (pipeline/estadios-outros-lista.ts): o Tinkercad tem 200 × 200 × 19 mm; 1,86 = 372 ÷ 200, a razão com a largura do Burst Standard Type (37,2 cm com as barreiras; beyblade.wiki dá ~41 cm, fator 2,05); sem fator no dado')),
  margemFora: faixaMm(2.8, 10, fonte('design', 'a mesma margem do BB-10: arcade, além da parede até contar como fora', 'a regra real é o bey sair do estádio')),
  // piso e parede de plástico (ABS do brinquedo): o contato do BB-10, sem o atrito calibrado dele (a calibração é só das chaves estadios.bb10.*)
  contato: CONTATO_BB10,
});
