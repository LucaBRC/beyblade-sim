// claude---(leva-estadios-outros)
import { estadio, faixaMm, fonte, num } from '../../src/content/autoria.ts';
import { CONTATO_BB10 } from './bb10.ts';

// Fase "Gravel" do Beyblade: Metal Fusion (Nintendo DS), modelo 294096. Malha grosseira (768 triângulos, 2 objetos): tigela quase preta, 3 arcos de parede
// cinza-claro e uma
// casca redonda cinza. Escala 203,4 mm por unidade (tigela em Ø 330 mm). Medido: centro a 24,8 mm, lábio a 49,5 (fundo 24,7), topo a 81,0 mm, Ø interno 327,8 e
// externo 357,0 mm,
// raio de fora 184,9 mm; 0 saídas medidas (a plataforma fica a 54% do topo).
// Atrito do piso: nenhuma fonte descreve (The Models Resource e Fandom só dão o nome da fase, sem número; 2 buscas): fica o contato plástico do BB-10, sem
// física nova. O nome ("cascalho") sugere piso áspero; é só palpite, o valor é o do BB-10.
// "Lábio" = menor altura nos ângulos a r = interno + 3 mm (a plataforma depois da parede; no bb10 dá 46,3 mm, o lábio da tabela do dump); fundo = lábio −
// centro.
export default estadio({
  id: 'ds-gravel',
  nome: 'Gravel (DS Metal Fusion)',
  alturas: 'ds-gravel',
  escala: num(1.0, fonte('medicao', 'rips-jogos/ds_metal-fusion-cyber-pegasus/modelos/294096_Stages_Gravel', 'mapa em mm reais (pipeline/estadios-outros-lista.ts): a malha do DS está em unidades do jogo; 203,4 mm/unidade = 330 ÷ (2 × 0,8113), a borda da tigela em Ø 330 mm como a do bb_1; sem fator no dado')),
  margemFora: faixaMm(2.8, 10, fonte('design', 'a mesma margem do BB-10: arcade, além da parede até contar como fora', 'a regra real é o bey sair do estádio')),
  // piso e parede de plástico (ABS do brinquedo): o contato do BB-10, sem o atrito calibrado dele (a calibração é só das chaves estadios.bb10.*)
  contato: CONTATO_BB10,
});
