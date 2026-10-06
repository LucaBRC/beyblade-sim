// claude---(leva-estadios-outros)
import { estadio, faixaMm, fonte, num } from '../../src/content/autoria.ts';
import { CONTATO_BB10 } from './bb10.ts';

// BeyStadium_Fixed_FlatBottom do Maverick_makes (Thingiverse 3340374, CC BY, "Metal Fight Hexagon Stadium 2"): o mesmo contorno hexagonal do Fixed, mas OUTRO
// fundo (centro
// plano de Ø ~66 mm e tigela mais funda: o ajuste linear das alturas dos dois deixa resíduo de 25 mm), por isso não é duplicata. Já em mm (304 mm de ponta a
// ponta; o eixo é o centro da
// caixa do hexágono, 54,50; 121,41) × 1,32 de PROJETO (K_HEXAGONO, o mesmo do Fixed: ver lá a medida do duelo). Medido: centro a 4,7 mm, lábio a 33,3 (fundo
// 28,6), topo a 69,0 mm, Ø interno
// 330,3 e externo 400,2 mm, raio de fora 206,5 mm. As 6 "saídas" (29,5° a 49°) são o anel passando além dos lados do hexágono (altura 0,0 mm), não vãos: a
// mesma limitação do Fixed.
// "Lábio" = menor altura nos ângulos a r = interno + 3 mm (a plataforma depois da parede; no bb10 dá 46,3 mm, o lábio da tabela do dump); fundo = lábio −
// centro.
export default estadio({
  id: 'hexagono-flatbottom',
  nome: 'Hexágono Metal Fight, fundo plano (Thingiverse 3340374)',
  alturas: 'hexagono-flatbottom',
  escala: num(1.0, fonte('stl', 'malhas-imprimiveis/thingiverse-3340374-beyblade-metal-fight-hexagon-stadium-2/BeyStadium_Fixed_FlatBottom.stl', 'mapa em mm reais (pipeline/estadios-outros-lista.ts): o STL já está em mm (303,95 × 266,98 × 52,31); 1,32 mm/mm = escala de projeto (K_HEXAGONO); sem fator no dado')),
  margemFora: faixaMm(2.8, 10, fonte('design', 'a mesma margem do BB-10: arcade, além da parede até contar como fora', 'a regra real é o bey sair do estádio')),
  // piso e parede de plástico (ABS do brinquedo): o contato do BB-10, sem o atrito calibrado dele (a calibração é só das chaves estadios.bb10.*)
  contato: CONTATO_BB10,
});
