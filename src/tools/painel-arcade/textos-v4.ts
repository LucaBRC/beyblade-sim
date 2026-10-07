// claude---(atributos-v4)
// Nome e descrição, para o dono, das chaves do Atributos v4 (arcade.v4.*; só valem com o seletor do Atributos em "v4"). Sem eles, a J mostrava a
// chave crua, e os dois vRef (o do choque e o do triângulo) ficavam com o mesmo nome (Crivo, 07-10). Puro.
import type { Texto } from './textos.ts';

const SO_V4 = ' Só vale com o Atributos em v4.';

export const TEXTOS_V4: Readonly<Record<string, Texto>> = {
  'arcade.v4.choque.fRef': { nome: 'v4 choque: força de hoje (N)',
    descricao: 'A força do choque no impacto mediano, a mesma de hoje (45 N). A batida cresce a partir dela com o peso e a velocidade.' + SO_V4 },
  'arcade.v4.choque.muRef': { nome: 'v4 choque: peso de referência (kg)',
    descricao: 'O "peso do par" (massa reduzida) do impacto mediano, medido no jogo de hoje. Congelado: não tem slider.' + SO_V4 },
  'arcade.v4.choque.vRef': { nome: 'v4 choque: velocidade de referência da batida (m/s)',
    descricao: 'A velocidade de aproximação do impacto mediano, medida no jogo de hoje (0,252 m/s). Batida mais rápida que isso fica mais forte; '
      + 'abaixo dela não há impacto novo. Congelado. Não é a velocidade do triângulo.' + SO_V4 },
  'arcade.v4.choque.fMax': { nome: 'v4 choque: força máxima (N)',
    descricao: 'O teto da batida mais forte (peso alto e muita velocidade).' + SO_V4 },
  'arcade.v4.choque.fAbertura': { nome: 'v4 choque: força do 1º choque (N)',
    descricao: 'O teto do primeiro choque de cada dupla, para a abertura não decidir a rodada sozinha.' + SO_V4 },
  'arcade.v4.choque.aberturaS': { nome: 'v4 choque: tempo de abertura (s)',
    descricao: 'Segundos do começo da rodada em que todo choque fica no teto do 1º choque. 0 = só o 1º choque de cada dupla.' + SO_V4 },
  'arcade.v4.choque.piso': { nome: 'v4 choque: batida lenta mais fraca (0/1)',
    descricao: 'Ligado, o toque lento fica mais fraco que hoje (até a força mínima), e a batida rápida continua forte: mais contraste entre toque e pancada. '
      + 'Os beys tendem a ficar mais "grudados". Desligado por padrão.' + SO_V4 },
  'arcade.v4.choque.fMin': { nome: 'v4 choque: força mínima da batida lenta (N)',
    descricao: 'O mínimo do toque lento com a chave acima ligada. 30 N foi o menor que passou na medida de segurança.' + SO_V4 },
  'arcade.v4.tombo.inclinacao': { nome: 'v4 tombo: proteção do leve',
    descricao: 'Quanto o bey leve (menos giro) é poupado de inclinar no choque. O empurrão não muda: ele ainda voa, mas não tomba tanto.' + SO_V4 },
  'arcade.v4.tombo.kD': { nome: 'v4 tombo: a DEF segura o eixo',
    descricao: 'Quanto a DEF alta tira da inclinação no choque. 0,5: a defesa mediana inclina 12% menos.' + SO_V4 },
  'arcade.v4.tombo.gMax': { nome: 'v4 tombo: teto da inclinação no choque',
    descricao: 'O máximo que o choque pode aumentar a inclinação de um bey (1,5 = até 50% a mais que a física). 2,24 = sem teto.' + SO_V4 },
  'arcade.v4.triangulo.ganho': { nome: 'v4 triângulo: dano pela velocidade',
    descricao: 'Quanto o dano de giro cresce com a velocidade de quem bate. 0 = desligado (a batida do v4 já cresce com a velocidade).' + SO_V4 },
  'arcade.v4.triangulo.vRef': { nome: 'v4 triângulo: velocidade de referência do dano (m/s)',
    descricao: 'A velocidade de quem bate em que o ganho de dano do triângulo chega ao valor cheio (0,5 m/s, medida). Fixo. Não é a velocidade do choque.'
      + SO_V4 },
  'arcade.v4.triangulo.pressao': { nome: 'v4 triângulo: pressão de choques seguidos',
    descricao: 'Choques seguidos em pouco tempo tiram cada vez mais giro (o ataque vence a stamina). Fixo no valor medido.' + SO_V4 },
  'arcade.v4.triangulo.janela': { nome: 'v4 triângulo: janela da pressão (s)',
    descricao: 'Quanto tempo um choque conta para a pressão do próximo. Fixo no valor medido.' + SO_V4 },
  'arcade.v4.triangulo.desgaste': { nome: 'v4 triângulo: desgaste da defesa encostada',
    descricao: 'Empurrar devagar, sem acertar, gasta o giro de quem tem DEF alta (a stamina vence a defesa).' + SO_V4 },
  'arcade.v4.notaKSta': { nome: 'v4: força da nota de STA',
    descricao: 'Quanto a nota de STA (0 a 10) muda a duração do giro. 0,1 = como as outras notas; 0,14 = a stamina dura mais.' + SO_V4 },
  'arcade.v4.coice.kE': { nome: 'v4 coice: empurrão por tipo',
    descricao: 'Quanto o ATK de quem bate contra a DEF de quem apanha muda o empurrão, uma vez por batida. 1: ataque em stamina empurra 16% mais.' + SO_V4 },
  'arcade.v4.coice.kR': { nome: 'v4 coice: rebote na defesa',
    descricao: 'Quem bate rápido numa DEF alta é jogado de volta. 0,5: o ataque na defesa mediana volta 12% mais.' + SO_V4 },
};
