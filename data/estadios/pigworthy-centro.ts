// claude---(leva-estadios-outros)
import { estadio, faixaMm, fonte, num } from '../../src/content/autoria.ts';
import { CONTATO_BB10 } from './bb10.ts';

// Bey_Stadium2_Center do Pigworthy (Thingiverse 4150726, CC BY-NC-SA, "BeyBlade Stadium"): só o disco central de Ø 181,99 mm × 9,56 mm de um estádio de 470 mm
// em peças; as
// outras peças (paredes, anel) não foram baixadas. É um FRAGMENTO: em mm reais o raio de fora fica em ~97 mm e o lançamento do duelo (±120 mm) cairia fora no
// tick 0. Escala de projeto
// 1,813 (Ø 330 mm, como a tigela do BB-10; mesmo tipo de ajuste que o dono pediu em 04-10-2026 para o ikpoo e o Cardavid), feita no pipeline: sem ela o estádio
// não é jogável.
// Medido (com a escala): centro a 11,5 mm, borda do disco a 17,0 mm (fundo 5,5), prato de Ø 330 sem parede (o "interno" Ø 170 é onde o prato passa de 75% do
// topo), raio de fora 169,6 mm, 0 saídas.
// Sem parede, o duelo termina por ring-out em 0,15 s.
// "Lábio" = menor altura nos ângulos a r = interno + 3 mm (a plataforma depois da parede; no bb10 dá 46,3 mm, o lábio da tabela do dump); fundo = lábio −
// centro.
export default estadio({
  id: 'pigworthy-centro',
  nome: 'Disco central Pigworthy (Thingiverse 4150726)',
  alturas: 'pigworthy-centro',
  escala: num(1.0, fonte('stl', 'malhas-imprimiveis/thingiverse-4150726-beyblade-stadium/Bey_Stadium2_Center.stl', 'mapa em mm reais (pipeline/estadios-outros-lista.ts): o STL está em mm (Ø 181,99 mm); escala de PROJETO 330 ÷ 181,99 = 1,813 no pipeline, para a tigela ter o Ø 330 do BB-10; sem fator no dado')),
  margemFora: faixaMm(2.8, 10, fonte('design', 'a mesma margem do BB-10: arcade, além da parede até contar como fora', 'a regra real é o bey sair do estádio')),
  // piso e parede de plástico (ABS do brinquedo): o contato do BB-10, sem o atrito calibrado dele (a calibração é só das chaves estadios.bb10.*)
  contato: CONTATO_BB10,
});
