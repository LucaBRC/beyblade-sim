// claude---(leva-estadios-outros)
import { estadio, faixaMm, fonte, num } from '../../src/content/autoria.ts';
import { CONTATO_BB10 } from './bb10.ts';

// Fase "Dead or Alive" do Beyblade: Metal Fusion (Nintendo DS), modelo 294094. Malha grosseira (655 triângulos, 2 objetos): tigela cinza com o logo, aro alto
// (0,64 unidade) e
// uma cerca octogonal verde translúcida (a textura lambert2 tem alfa; a física a trata como parede sólida, como o mapa de altura não tem transparência). Escala
// 105,2 mm por unidade (o
// aro da tigela, r 1,568, em Ø 330 mm). Medido: centro a 23,5 mm, lábio a 81,4 (fundo 57,9: o aro sobe direto, sem plataforma), topo a 100,6 mm, Ø interno
// 315,1 (o limiar de 75% pega o aro
// e a cerca juntos) e externo 435,1 mm, raio de fora 224,0 mm; 0 saídas.
// Atrito do piso: nenhuma fonte descreve (The Models Resource e Fandom só dão o nome da fase, sem número; 2 buscas): fica o contato plástico do BB-10, sem
// física nova.
// "Lábio" = menor altura nos ângulos a r = interno + 3 mm (a plataforma depois da parede; no bb10 dá 46,3 mm, o lábio da tabela do dump); fundo = lábio −
// centro.
export default estadio({
  id: 'ds-dead-or-alive',
  nome: 'Dead or Alive (DS Metal Fusion)',
  alturas: 'ds-dead-or-alive',
  escala: num(1.0, fonte('medicao', 'rips-jogos/ds_metal-fusion-cyber-pegasus/modelos/294094_Stages_Dead_or_Alive', 'mapa em mm reais (pipeline/estadios-outros-lista.ts): a malha do DS está em unidades do jogo; 105,2 mm/unidade = 330 ÷ (2 × 1,568), a borda da tigela em Ø 330 mm como a do bb_1; sem fator no dado')),
  margemFora: faixaMm(2.8, 10, fonte('design', 'a mesma margem do BB-10: arcade, além da parede até contar como fora', 'a regra real é o bey sair do estádio')),
  // piso e parede de plástico (ABS do brinquedo): o contato do BB-10, sem o atrito calibrado dele (a calibração é só das chaves estadios.bb10.*)
  contato: CONTATO_BB10,
});
