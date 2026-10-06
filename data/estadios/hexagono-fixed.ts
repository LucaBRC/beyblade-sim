// claude---(leva-estadios-outros)
import { estadio, faixaMm, fonte, num } from '../../src/content/autoria.ts';
import { CONTATO_BB10 } from './bb10.ts';

// BeyStadium_Fixed do Maverick_makes (Thingiverse 3340304, CC BY-SA), reparo do BeyStadium de MegaSonicKid (2660890, CC BY-NC): DUPLICATA, os 177 vértices do Fixed estão
// nos 259 do original, mesma cobertura e Δ de altura ≤ 0,088 unidade; por isso só o Fixed entra. Hexágono do tipo BB-10 (3 paredes e 3 lados abertos), tigela de fundo parabólico.
// Escala 10,961 mm por unidade (hexágono de 304 mm de ponta a ponta, o do FlatBottom em mm). Medido: centro a 10,2 mm, topo a 64,6 mm, Ø interno 248,9 e externo 302,0 mm, raio
// de fora 157,4 mm, 6 saídas curtas (28,5° a 38,5°) onde a parede passa de 3 lados para os cantos. Menor que o BB-10 (Ø 330): o lançamento do duelo (120 mm) cabe, com 4,5 mm de folga.
export default estadio({
  id: 'hexagono-fixed',
  nome: 'Hexágono Metal Fight (Thingiverse 3340304)',
  alturas: 'hexagono-fixed',
  escala: num(1.0, fonte('stl', 'malhas-imprimiveis/thingiverse-3340304-beyblade-metal-fight-hexagon-stadium/BeyStadium_Fixed.stl', 'mapa em mm reais (pipeline/estadios-outros-lista.ts): o STL está em unidades sem mm (27,73 × 24,35 × 5,97); 10,961 mm/unidade = 303,95 ÷ 27,73, a razão em planta com o FlatBottom (304 mm), do mesmo hexágono; sem fator no dado')),
  margemFora: faixaMm(2.8, 10, fonte('design', 'a mesma margem do BB-10: arcade, além da parede até contar como fora', 'a regra real é o bey sair do estádio')),
  // piso e parede de plástico (ABS do brinquedo): o contato do BB-10, sem o atrito calibrado dele (a calibração é só das chaves estadios.bb10.*)
  contato: CONTATO_BB10,
});
