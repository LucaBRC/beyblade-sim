// claude---(leva-estadios-outros)
import { estadio, faixaMm, fonte, num } from '../../src/content/autoria.ts';
import { CONTATO_BB10 } from './bb10.ts';

// Beyblade_Stadium_ do Caneruyank (Thingiverse 4257097, CC BY-NC): octógono de piso plano (Ø ~1260 unidades), rampa e paredes de 544 unidades, com saídas. A
// unidade NÃO é
// conhecida (o arquivo tem 2826 × 2646 × 544 sem mm). Palpite, escrito como tal: 0,1316 mm/unidade = 372 ÷ 2826,37, a largura do Burst Beystadium Standard Type
// (37,2 cm com as barreiras,
// worldbeyblade.org B-09); dá 71,6 mm de altura total (a ficha cita 7 cm de cobertura) e uma tigela de Ø interno 322 mm (o BB-10 é 330), as duas conferências
// independentes. Com 0,1 mm/unidade
// seria 283 mm de largura. Medido: centro a 19,7 mm, lábio a 42,1 (fundo 22,4), topo a 67,4 mm, Ø interno 322,4 e externo 402,8 mm, raio de fora 207,8 mm. Das
// 5 "saídas" só a de 310° (8,5°,
// altura 26 mm no anel) é um vão; as de 47°, 90°, 134° e 270° são o anel (r 181,3 mm) passando além dos lados do octógono (altura ≤ 0,9 mm; meia largura em y
// ~174 mm). O eixo é o centro do piso plano (2513,19; 4728,85).
// "Lábio" = menor altura nos ângulos a r = interno + 3 mm (a plataforma depois da parede; no bb10 dá 46,3 mm, o lábio da tabela do dump); fundo = lábio −
// centro.
export default estadio({
  id: 'caneruyank-octogono',
  nome: 'Octógono Caneruyank (Thingiverse 4257097)',
  alturas: 'caneruyank-octogono',
  escala: num(1.0, fonte('stl', 'malhas-imprimiveis/thingiverse-4257097-beyblade-stadium/Beyblade_Stadium_.stl', 'mapa em mm reais (pipeline/estadios-outros-lista.ts): o STL está em unidades sem mm (2826,37 × 2646,16 × 543,93); 0,1316 mm/unidade é um PALPITE (a largura de 372 mm do Burst Standard Type), sem fator no dado')),
  margemFora: faixaMm(2.8, 10, fonte('design', 'a mesma margem do BB-10: arcade, além da parede até contar como fora', 'a regra real é o bey sair do estádio')),
  // piso e parede de plástico (ABS do brinquedo): o contato do BB-10, sem o atrito calibrado dele (a calibração é só das chaves estadios.bb10.*)
  contato: CONTATO_BB10,
});
