// claude---(leva-estadios-outros)
import { estadio, faixaMm, fonte, num } from '../../src/content/autoria.ts';
import { CONTATO_BB10 } from './bb10.ts';

// Fase "Normal" do Beyblade: Metal Fusion (Nintendo DS), modelo 294093 do The Models Resource (rips-jogos/ds_metal-fusion-cyber-pegasus). Malha grosseira
// (708 triângulos, 2 objetos): 3 paredes cinza-claro sobre uma casca preta octogonal, a tigela azul-marinho escura. Escala 121,6 mm por unidade do jogo, que
// põe a
// tigela em Ø 330 mm (o BB-10 do dump é Ø 330). Medido no mapa: centro a 24,2 mm, lábio a 52,7 (fundo 28,5), topo da parede a 80,4 mm, Ø interno 327,7 e
// externo 357,3 mm,
// raio de fora 185,0 mm. 0 saídas medidas: a plataforma entre as paredes fica a 70% do topo, acima do limiar de 50% do anel de medição (como o bb_5 do dump); o
// bey sai por cima.
// Atrito do piso: nenhuma fonte descreve (The Models Resource e Fandom só dão o nome da fase, sem número; 2 buscas): fica o contato plástico do BB-10, sem
// física nova.
// "Lábio" = menor altura nos ângulos a r = interno + 3 mm (a plataforma depois da parede; no bb10 dá 46,3 mm, o lábio da tabela do dump); fundo = lábio −
// centro.
export default estadio({
  id: 'ds-normal',
  nome: 'Normal (DS Metal Fusion)',
  alturas: 'ds-normal',
  escala: num(1.0, fonte('medicao', 'rips-jogos/ds_metal-fusion-cyber-pegasus/modelos/294093_Stages_Normal', 'mapa em mm reais (pipeline/estadios-outros-lista.ts): a malha do DS está em unidades do jogo; 121,6 mm/unidade = 330 ÷ (2 × 1,3569), a borda da tigela em Ø 330 mm como a do bb_1; sem fator no dado')),
  margemFora: faixaMm(2.8, 10, fonte('design', 'a mesma margem do BB-10: arcade, além da parede até contar como fora', 'a regra real é o bey sair do estádio')),
  // piso e parede de plástico (ABS do brinquedo): o contato do BB-10, sem o atrito calibrado dele (a calibração é só das chaves estadios.bb10.*)
  contato: CONTATO_BB10,
});
