// claude---(leva-lancador-cenario)
// Os 7 cenários do 3DS que a opção `arcade.cenario.escolha` mostra em volta do estádio (valor 1 a 7; 0 = nenhum). O `id` é o nome do glb em
// public/modelos (pipeline/modelos-cena.ts, na mesma ordem: o teste tests/pipeline/cena-glb.test.ts confere). Puro.

export interface CenarioDaLista {
  /** o valor da opção na janela J */
  readonly valor: number;
  readonly id: string;
  readonly nome: string;
  /** o que se vê, para a janela */
  readonly frase: string;
}

export const CENARIOS_3DS: readonly CenarioDaLista[] = [
  { valor: 1, id: 'cenario-bg1', nome: 'bg1', frase: 'parque com árvores sob céu nublado' },
  { valor: 2, id: 'cenario-bg2', nome: 'bg2', frase: 'campo aberto sob céu azul de nuvens' },
  { valor: 3, id: 'cenario-bg3', nome: 'bg3', frase: 'pátio de tijolos ao entardecer' },
  { valor: 4, id: 'cenario-bg4', nome: 'bg4', frase: 'ginásio lotado, piso de madeira' },
  { valor: 5, id: 'cenario-bg5', nome: 'bg5', frase: 'espaço de fractais azuis e roxos' },
  { valor: 6, id: 'cenario-bg6', nome: 'bg6', frase: 'terra batida sob céu cinza-azulado' },
  { valor: 7, id: 'cenario-demo1208', nome: 'bg da demo', frase: 'parque de árvores e canteiros (demo do 3DS)' },
];

/** o cenário da opção (arredondada); undefined para 0 ou valor que não existe */
export const cenarioDoValor = (valor: number): CenarioDaLista | undefined => CENARIOS_3DS.find((c) => c.valor === Math.round(valor));

/** O raio da parede do cenário, em raios do estádio: a câmera orbita e dá zoom dentro dele (a viva fica a ~4 raios; a mesa, a ~4,1). */
export const RAIOS_DE_PAREDE = 8;
/** Onde fica o gramado: sob o tampo da mesa (espessura 0,03 m de mesa-visao.ts + 0,5 mm) ou, sem mesa, um pouco abaixo do piso do estádio, m */
export const ABAIXO_DO_TAMPO = 0.0305;
export const ABAIXO_DO_PISO = 0.002;
