// claude---(leva-estadios-outros)
import { estadio, faixaMm, fonte, num } from '../../src/content/autoria.ts';
import { CONTATO_BB10 } from './bb10.ts';

// BeyStadium_Fixed do Maverick_makes (Thingiverse 3340304, CC BY-SA), reparo do BeyStadium de MegaSonicKid (2660890, CC BY-NC): DUPLICATA, os 177 vértices do
// Fixed estão
// nos 259 do original, mesma cobertura e Δ de altura ≤ 0,1 unidade (0,098 na grade de 1 mm); por isso só o Fixed entra. Hexágono do tipo BB-10 (3 paredes e 3
// lados abertos), tigela de fundo parabólico.
// Escala 14,47 mm por unidade = 10,961 (o hexágono do FlatBottom, em mm, tem 304 mm de ponta a ponta) × 1,32 de PROJETO (K_HEXAGONO): em mm reais o duelo
// termina por ring-out em 0,14 a 0,20 s;
// com 1,32 a tigela fica em Ø ~330 (a do BB-10), o hexágono em ~402 mm de ponta a ponta (o BB-10 real: 446) e o duelo dura 0,4 a 1,7 s, como no BB-10 (0,5 a
// 1,05 s). Para o tamanho do arquivo: K_HEXAGONO = 1.
// Medido: centro a 13,5 mm, lábio a 50,7 (fundo 37,2), topo a 86,2 mm, Ø interno 329,1 e externo 400,4 mm, raio de fora 206,6 mm. As 6 "saídas" (29,5° a 38,5°)
// NÃO são vãos: o anel de medição (r 182,4 mm)
// passa além dos lados do hexágono (meia largura entre lados ~176 mm), onde a altura é 0 (0,0 mm nos 6 centros de lado); as 3 paredes e os 3 lados abertos
// reais não aparecem. Limitação da arena radial:
// quem rola por um lado conta como fora só em r 206,6 mm, contra a borda real em ~176 (30 mm de zona fantasma); não é corrigível sem mexer em medir-parede.ts.
// "Lábio" = menor altura nos ângulos a r = interno + 3 mm (a plataforma depois da parede; no bb10 dá 46,3 mm, o lábio da tabela do dump); fundo = lábio −
// centro.
export default estadio({
  id: 'hexagono-fixed',
  nome: 'Hexágono Metal Fight (Thingiverse 3340304)',
  alturas: 'hexagono-fixed',
  escala: num(1.0, fonte('stl', 'malhas-imprimiveis/thingiverse-3340304-beyblade-metal-fight-hexagon-stadium/BeyStadium_Fixed.stl', 'mapa em mm reais (pipeline/estadios-outros-lista.ts): o STL está em unidades sem mm (27,73 × 24,35 × 5,97); 14,47 mm/unidade = 10,961 (303,95 ÷ 27,73, a razão em planta com o FlatBottom em mm) × 1,32 (escala de projeto, K_HEXAGONO); sem fator no dado')),
  margemFora: faixaMm(2.8, 10, fonte('design', 'a mesma margem do BB-10: arcade, além da parede até contar como fora', 'a regra real é o bey sair do estádio')),
  // piso e parede de plástico (ABS do brinquedo): o contato do BB-10, sem o atrito calibrado dele (a calibração é só das chaves estadios.bb10.*)
  contato: CONTATO_BB10,
});
