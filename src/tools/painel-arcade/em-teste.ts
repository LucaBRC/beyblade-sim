// claude---(painel-b)
// A lista da seção "Em teste" (regra do dono, 04-10-2026: função nova entra atrás de um toggle desligado e só vira padrão quando ele
// aprovar). Acrescentar uma novidade = uma linha aqui; a janela desenha o interruptor, trava no modo que não a tem e liga/desliga
// pela chave. "Desligado = como era antes" vale para todas. As `controles.*` não são do arcade: o canal as leva ao F1 em qualquer
// preset (a batalha compila os golpes do tuning dele na rodada seguinte) e as trava fora do Arcade. Puro.

export interface ItemTeste {
  readonly id: string;
  readonly nome: string;
  /** uma frase do que muda quando liga */
  readonly frase: string;
  /** quando entrou (dd-mm-aaaa) */
  readonly data: string;
  readonly chave: string;
  /** o valor ligado (SI); com `doTuning`, o do tuning do Arcade quando ele for maior que zero (o valor que o dono já usa) */
  readonly ligar: number;
  readonly doTuning?: true;
  /** aviso extra (ex.: ainda não aprovado no plano) */
  readonly aviso?: string;
}

export const EM_TESTE: readonly ItemTeste[] = [
  { id: 'investida', nome: 'Investida (tecla Z, 1P)', data: '04-10-2026', chave: 'controles.investida.ligado', ligar: 1,
    frase: 'um golpe manual em fases (mira, estocada, recuperação) com barra de energia no HUD; desligada, não há golpes nem barra.' },
  { id: 'teleguiada', nome: 'Investida teleguiada', data: '04-10-2026', chave: 'controles.investida.teleguiada', ligar: 1, // claude---(investida-guiada)
    frase: 'a estocada vira para o rival até o 1º contato, com aceleração limitada (o Desvio rápido ainda escapa). Só age com a Investida ligada.' },
  { id: 'cpu', nome: 'CPU usa golpes', data: '04-10-2026', chave: 'controles.cpu.ligado', ligar: 1,
    frase: 'a CPU do 2P joga com os golpes ligados (investe, bloqueia, desvia); desligada, o 2P só gira.' },
  { id: 'bloqueio', nome: 'Bloqueio (tecla X)', data: '04-10-2026', chave: 'controles.bloqueio.ligado', ligar: 1,
    frase: 'defesa manual: aguenta a batida e devolve parte dela.', aviso: 'ainda não aprovado no plano: testar depois da Investida' },
  { id: 'desvio', nome: 'Desvio (tecla D)', data: '04-10-2026', chave: 'controles.desvio.ligado', ligar: 1,
    frase: 'esquiva manual: o bey sai da linha do golpe.', aviso: 'ainda não aprovado no plano: testar depois da Investida' },
  { id: 'folga', nome: 'Folga do eixo firme (1°)', data: '04-10-2026', chave: 'arcade.estabilidade.folga', ligar: 1,
    frase: 'o eixo firme só corrige o cambaleio acima de 1°: tira o balanço grande e deixa o natural. Só age com o Eixo firme ligado.' },
  { id: 'formula-tipo', nome: 'Atributos pelo tipo', data: '04-10-2026', chave: 'arcade.atributos.formulaTipo', ligar: 1,
    frase: 'ATK/DEF/STA saem do tipo oficial do bey (base do tipo + tanh das peças) em vez da fórmula de hoje.' },
  { id: 'eixo-firme', nome: 'Eixo firme (sem cambaleio)', data: '04-10-2026', chave: 'arcade.estabilidade.amortecimento', ligar: 100, doTuning: true,
    frase: 'o eixo acompanha o giro e o tremor rápido da ponta plana some.' },
  { id: 'teto-primeiro-choque', nome: 'Teto só no 1º choque', data: '04-10-2026', chave: 'arcade.choque.soPrimeiro', ligar: 1, // claude---(teto-primeiro-choque)
    frase: 'o teto de força do choque vale só no 1º choque de cada par; depois o empurrão segue a velocidade real (mais rápido, empurra mais).' },
  { id: 'giro-parede', nome: 'Giro na parede', data: '04-10-2026', chave: 'arcade.giro.parede', ligar: 1, // claude---(perda-de-giro)
    frase: 'a roda raspando o talude do estádio perde giro com o mesmo desconto da ponta (60% fica); hoje é o único contato sem desconto.' },
  { id: 'ima-centro', nome: 'Ímã do centro', data: '04-10-2026', chave: 'arcade.imaCentro.ligado', ligar: 1, // claude---(ima-centro)
    frase: 'puxa para o centro quem passa de 60% do raio, mais forte em quem corre em volta da borda (o L-Drago colado na parede).' },
  { id: 'lancador-forca', nome: 'Força do lançamento', data: '04-10-2026', chave: 'arcade.lancador.ligado', ligar: 1, // claude---(lancamento-forca)
    frase: 'a força de cada lado escala o giro e a velocidade de saída do lançamento: o jogador usa o ajuste "força do jogador", a CPU escolhe pelo tipo do bey e pelo nível.' },
  { id: 'oficina', nome: 'Oficina de combos (tecla O)', data: '04-10-2026', chave: 'arcade.oficina.ligado', ligar: 1, // claude---(oficina-tela)
    frase: 'na seleção, a tecla O (ou o botão Oficina) monta um bey com peças de beys diferentes; o combo salvo aparece na seleção com a marca OFICINA.' },
  { id: 'serie', nome: 'Série ao vivo (R = próxima rodada)', data: '04-10-2026', chave: 'arcade.partida.serie', ligar: 1, // claude---(batalha-serie-relogio)
    frase: 'a batalha vira série: placar entre as rodadas, pontos por fim (data/regras.ts), fim da série e revanche; desligada, é uma rodada e R recomeça.' },
  { id: 'relogio', nome: 'Relógio da rodada (25 s)', data: '04-10-2026', chave: 'arcade.partida.relogioS', ligar: 25, // claude---(batalha-serie-relogio)
    frase: 'a rodada tem no máximo 25 s; ao acabar, vence a maior barra de giro (folga de 3 pontos), senão empate e a rodada se repete.', aviso: 'não decide nada no sim: só encerra a leitura da rodada; os beys seguem na tela' },
  { id: 'firmeza-cone', nome: 'Firmeza no cone', data: '03-10-2026', chave: 'arcade.estabilidade.firmeza', ligar: 3, doTuning: true,
    frase: 'o bey volta para dentro do cone da ponta em vez de inclinar até 10°, sem estacionar no centro.' },
];

/** Ligado quando passa do limiar: 0,5 nos interruptores 0/1 (como o jogo os lê), qualquer valor acima de zero nos graduados. */
export const ligadoEm = (i: ItemTeste, valor: number | undefined): boolean => (valor ?? 0) >= (i.ligar === 1 ? 0.5 : 1e-9);

/** O valor que o interruptor põe ao ligar. */
export const valorLigado = (i: ItemTeste, tuning: number | undefined): number => (i.doTuning && tuning !== undefined && tuning > 0 ? tuning : i.ligar);
