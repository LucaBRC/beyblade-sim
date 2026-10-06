// claude---(leva-estadios-outros)
import { estadio, faixaMm, fonte, num } from '../../src/content/autoria.ts';
import { CONTATO_BB10 } from './bb10.ts';

// Fase "Ice" do Beyblade: Metal Fusion (Nintendo DS), modelo 294097. Malha grosseira (768 triângulos, 2 objetos): tigela azul e 3 arcos de parede azul-gelo
// claro numa casca
// azul redonda. Escala 128,1 mm por unidade (tigela em Ø 330 mm). Medido: centro a 26,6 mm, lábio a 57,6 (fundo 31,0), topo a 100,6 mm, Ø interno 328,9 e
// externo 378,2 mm,
// raio de fora 195,5 mm; 0 saídas medidas: o anel de medição (meio da parede medida, r 177 mm) cai na rampa que sai das paredes e nunca desce de 50% do máximo;
// o bey sai por cima.
// Atrito do piso: nenhuma fonte descreve (The Models Resource e Fandom só dão o nome da fase, sem número; 2 buscas): fica o contato plástico do BB-10, sem
// física nova. O nome ("gelo") sugere piso escorregadio; é só palpite, o valor é o do BB-10.
// "Lábio" = menor altura nos ângulos a r = interno + 3 mm (a plataforma depois da parede; no bb10 dá 46,3 mm, o lábio da tabela do dump); fundo = lábio −
// centro.
export default estadio({
  id: 'ds-ice',
  nome: 'Ice (DS Metal Fusion)',
  alturas: 'ds-ice',
  escala: num(1.0, fonte('medicao', 'rips-jogos/ds_metal-fusion-cyber-pegasus/modelos/294097_Stages_Ice', 'mapa em mm reais (pipeline/estadios-outros-lista.ts): a malha do DS está em unidades do jogo; 128,1 mm/unidade = 330 ÷ (2 × 1,2885), a borda da tigela em Ø 330 mm como a do bb_1; sem fator no dado')),
  margemFora: faixaMm(2.8, 10, fonte('design', 'a mesma margem do BB-10: arcade, além da parede até contar como fora', 'a regra real é o bey sair do estádio')),
  // piso e parede de plástico (ABS do brinquedo): o contato do BB-10, sem o atrito calibrado dele (a calibração é só das chaves estadios.bb10.*)
  contato: CONTATO_BB10,
});
