// claude---(leva-estadios-outros)
import { estadio, faixaMm, fonte, num } from '../../src/content/autoria.ts';
import { CONTATO_BB10 } from './bb10.ts';

// Fase "Tournament" do Beyblade: Metal Fusion (Nintendo DS), modelo 294095. Malha grosseira (896 triângulos, 2 objetos): tigela vermelha (aqui a tigela é a
// textura lambert2,
// o contrário das outras fases), anel de parede de r 0,72 a 0,88 e uma casca roxa com dois canais (vermelho e azul). Escala 227,9 mm por unidade (a borda da
// tigela em Ø 330 mm).
// Medido: centro a 18,6 mm, lábio a 54,3 (fundo 35,7), topo a 74,9 mm, Ø interno 328,0 e externo 400,3 mm, raio de fora 206,6 mm; 0 saídas medidas (a
// plataforma de fora fica a 72% a 87% do topo).
// Atrito do piso: nenhuma fonte descreve (The Models Resource e Fandom só dão o nome da fase, sem número; 2 buscas): fica o contato plástico do BB-10, sem
// física nova.
// "Lábio" = menor altura nos ângulos a r = interno + 3 mm (a plataforma depois da parede; no bb10 dá 46,3 mm, o lábio da tabela do dump); fundo = lábio −
// centro.
export default estadio({
  id: 'ds-tournament',
  nome: 'Tournament (DS Metal Fusion)',
  alturas: 'ds-tournament',
  escala: num(1.0, fonte('medicao', 'rips-jogos/ds_metal-fusion-cyber-pegasus/modelos/294095_Stages_Tournament', 'mapa em mm reais (pipeline/estadios-outros-lista.ts): a malha do DS está em unidades do jogo; 227,9 mm/unidade = 330 ÷ (2 × 0,7241), a borda da tigela em Ø 330 mm como a do bb_1; sem fator no dado')),
  margemFora: faixaMm(2.8, 10, fonte('design', 'a mesma margem do BB-10: arcade, além da parede até contar como fora', 'a regra real é o bey sair do estádio')),
  // piso e parede de plástico (ABS do brinquedo): o contato do BB-10, sem o atrito calibrado dele (a calibração é só das chaves estadios.bb10.*)
  contato: CONTATO_BB10,
});
