// claude---(painel-b)
// A lista da seção "Em teste" (regra do dono, 04-10-2026: função nova entra atrás de um toggle desligado e só vira padrão quando ele aprovar).
// Uma novidade = uma linha aqui; a janela desenha o interruptor, trava no modo que não a tem e liga/desliga pela chave. "Desligado = como era antes".
// As `controles.*` não são do arcade: o canal as leva ao F1 em qualquer preset e as trava fora do Arcade. Puro. claude---(painel-j-limpeza) em grupos
// com título, nome e frase em português corrido, e os números de cada novidade ao lado do interruptor dela em vez de soltos no Avançado.

import { CENARIOS_3DS } from '../visao/cenario/lista.ts'; // claude---(leva-lancador-cenario)

export interface GrupoTeste { readonly id: string; readonly titulo: string; readonly sub: string }

export const GRUPOS_TESTE: readonly GrupoTeste[] = [
  { id: 'golpes', titulo: 'Golpes manuais', sub: 'teclas na batalha; só no modo Arcade' },
  { id: 'partida', titulo: 'Partida e telas', sub: 'série de rodadas, relógio, oficina' },
  { id: 'lancamento', titulo: 'Lançamento', sub: 'a força do puxão' },
  { id: 'visual', titulo: 'Visual da batalha', sub: 'só desenho: não muda a física nem o replay' }, // claude---(leva-lancador-cenario)
  { id: 'giro', titulo: 'Giro e batidas', sub: 'onde o bey perde ou ganha giro' },
  { id: 'ima', titulo: 'Ímã do centro', sub: 'puxa quem corre colado na borda' },
  { id: 'atributos', titulo: 'Atributos e dano', sub: 'como ATK, DEF e STA mexem na batalha' },
  { id: 'estabilidade', titulo: 'Estabilidade do bey', sub: 'o cambaleio e a inclinação' },
  { id: 'ds3', titulo: 'Efeitos e sons do 3DS', sub: 'o jogo do 3DS no jogo; valem na próxima rodada' }, // claude---(leva-efeitos-sons)
];

export interface OpcaoTeste { readonly valor: number; readonly nome: string; readonly frase: string }
export interface ItemTeste {
  readonly id: string;
  readonly nome: string;
  /** uma ou duas frases do que muda quando liga */
  readonly frase: string;
  /** o grupo (GRUPOS_TESTE) onde a linha aparece */
  readonly grupo: string;
  readonly chave: string;
  /** o valor ligado (SI); com `doTuning`, o do tuning do Arcade quando ele for maior que zero (o valor que o dono já usa) */
  readonly ligar: number;
  readonly doTuning?: true;
  /** aviso extra (ex.: decisão que é do dono) */
  readonly aviso?: string;
  /** em vez do interruptor, botões de escolha (0, 1, 2...) */
  readonly opcoes?: readonly OpcaoTeste[];
  /** sem interruptor: a própria chave é um número (0 = desligado) */
  readonly soNumero?: true;
  /** chaves numéricas que ficam sob a linha (texto próprio em textos.ts) */
  readonly numeros?: readonly string[];
  /** claude---(janela-j) o valor que significa "desligado" quando não é 0 (o coice base: 1 = desligado); sem ele valem `ligar` e o 0 */
  readonly desligadoEm?: number;
  /**
   * claude---(opcoes-j) as outras chaves que o interruptor liga junto (chave → valor ligado): uma linha só para um conjunto medido. Desligar volta cada uma
   * ao padrão do preset (não a 0: o ganho do triângulo desliga em 1, o teto do elástico fica 0,1)
   */
  readonly conjunto?: Readonly<Record<string, number>>;
}

export const EM_TESTE: readonly ItemTeste[] = [
  { id: 'investida', grupo: 'golpes', nome: 'Investida (tecla Z, jogador 1)', chave: 'controles.investida.ligado', ligar: 1,
    frase: 'Golpe de ataque manual: você mira, estoca e recupera, gastando a barra de energia que aparece na tela. Desligada, não há golpes nem barra.' },
  { id: 'teleguiada', grupo: 'golpes', nome: 'Investida teleguiada', chave: 'controles.investida.teleguiada', ligar: 1, // claude---(investida-guiada)
    frase: 'A estocada vira para o rival até o primeiro contato, com curva limitada (o Desvio ainda escapa). Precisa da Investida ligada.' },
  { id: 'duas-fases', grupo: 'golpes', nome: 'Investida em duas fases (tecla A)', chave: 'controles.investida.duasFases', ligar: 1,
    frase: 'A preparação segue o rival e só trava no último instante. Na estocada, a tecla A (Num 4) gasta um pouco de barra para corrigir a rota se o rival saiu da mira. Com a teleguiada, só a preparação segue.',
    aviso: 'decisão sua: duas fases e teleguiada juntas (valem as duas, com regra)' },
  { id: 'status-golpe', grupo: 'golpes', nome: 'Notas mudam o golpe (ATK e SPD)', chave: 'controles.investida.statusGolpe', ligar: 1,
    frase: 'O ATK do bey reforça ou enfraquece a Investida (até 12,5%) e o SPD encurta a preparação e reforça o Inclinar. Não dá dano extra. O SPD hoje é neutro (o Atributos v3 o deixa em 1).' }, // claude---(opcoes-j) o modelo dos status saiu
  { id: 'especial', grupo: 'golpes', nome: 'Especial (tecla P)', chave: 'controles.especial.ligado', ligar: 1,
    frase: 'Uma Investida completa que gasta giro (8%) em vez de barra, e bate bem mais forte. Só sai com a barra cheia e o giro acima de 60% do lançamento. Precisa da Investida ligada.',
    aviso: 'decisão sua: a barra cheia só libera o Especial, ou também gasta?' },
  { id: 'inclinar', grupo: 'golpes', nome: 'Inclinar (W para o centro, U para a borda)', chave: 'controles.orbita.ligado', ligar: 1,
    frase: 'Segurar W (Num 5) empurra o bey para o centro; U (Num 6), para a borda. Não gasta barra e funciona entre os golpes; a CPU usa para sair da borda. Precisa de algum golpe ligado.' },
  { id: 'bloqueio', grupo: 'golpes', nome: 'Bloqueio (tecla X)', chave: 'controles.bloqueio.ligado', ligar: 1,
    frase: 'Defesa manual: o bey aguenta a batida e devolve parte dela.', aviso: 'ainda não aprovado no plano: testar depois da Investida' },
  { id: 'desvio', grupo: 'golpes', nome: 'Desvio (tecla D)', chave: 'controles.desvio.ligado', ligar: 1,
    frase: 'Esquiva manual: o bey sai da linha do golpe.', aviso: 'ainda não aprovado no plano: testar depois da Investida' },
  { id: 'barra-vazia', grupo: 'golpes', nome: 'Barra de energia começa vazia', chave: 'controles.barra.vazia', ligar: 1,
    frase: 'Cada rodada começa com a barra em 0, como no beyblade-arena. Desligado, começa em 70% e a Investida já sai. Precisa de algum golpe ligado.' },
  { id: 'cpu', grupo: 'golpes', nome: 'CPU usa golpes', chave: 'controles.cpu.ligado', ligar: 1, numeros: ['controles.cpu.nivel'],
    frase: 'A CPU do jogador 2 joga com os golpes ligados (investe, bloqueia, desvia). Desligada, o jogador 2 só gira.' },
  { id: 'serie', grupo: 'partida', nome: 'Série de rodadas (R = próxima)', chave: 'arcade.partida.serie', ligar: 1, // claude---(batalha-serie-relogio)
    frase: 'A batalha vira uma série: placar entre as rodadas, pontos por tipo de fim, fim da série e revanche. Desligada, é uma rodada só e R recomeça.' },
  { id: 'relogio', grupo: 'partida', nome: 'Relógio da rodada (25 s)', chave: 'arcade.partida.relogioS', ligar: 25, numeros: ['arcade.partida.folgaGiro'],
    frase: 'A rodada dura no máximo 25 s. Ao acabar, vence quem tem a maior barra de giro; se a diferença for pequena, empata e a rodada se repete.',
    aviso: 'só encerra a leitura da rodada: os beys seguem girando na tela' },
  { id: 'oficina', grupo: 'partida', nome: 'Oficina de combos (tecla O)', chave: 'arcade.oficina.ligado', ligar: 1, // claude---(oficina-tela)
    frase: 'Na seleção, a tecla O (ou o botão Oficina) monta um bey com peças de beys diferentes. O combo salvo aparece na seleção com a marca OFICINA.' },
  // claude---(selecao-c-padrao) a seleção é só o layout C; o que se escolhe é a paleta (as 3 são do dono).
  // 1 (Neon ciano) é o padrão: só as outras contam como ligadas
  { id: 'paleta-selecao', grupo: 'partida', nome: 'Cores da tela de seleção', chave: 'arcade.selecao.paleta', ligar: 2, desligadoEm: 1,
    opcoes: [
      { valor: 1, nome: 'Neon ciano', frase: 'ciano neon' }, { valor: 2, nome: 'Brasa', frase: 'tons quentes' },
      { valor: 3, nome: 'Galáxia', frase: 'tons de espaço' },
    ],
    frase: 'As cores da tela de seleção (1P e 2P em cima, estádio no medalhão, grade com filtros e busca). Vale na próxima vez que a seleção abrir.' },
  { id: 'variacoes-grade', grupo: 'partida', nome: 'Variações na grade', chave: 'arcade.selecao.variacoes', ligar: 1, // claude---(variacoes-grade)
    opcoes: [{ valor: 0, nome: 'Soltas', frase: 'cada bey no seu cartão' }, { valor: 1, nome: 'Agrupadas', frase: 'um cartão por besta, com o dropdown' }],
    frase: 'Soltas: cada bey no seu cartão da grade, sem dropdown (a tecla V não abre nada). Agrupadas: um cartão por besta e o dropdown das variações. Troca na hora; filtros, busca e Tab seguem iguais.' },
  // claude---(comparacao-3d) a comparação do Tab com cada bey de lado em 3D (glb real); desligada por padrão até ele aprovar
  { id: 'comparacao-3d', grupo: 'visual', nome: 'Comparação do Tab em 3D (cada bey de lado)', chave: 'arcade.selecao.comparacao3d', ligar: 1,
    frase: 'Com o Tab aberto na seleção, cada bey aparece de lado, o corpo inteiro (face, clear wheel, metal wheel, track e ponta), girando devagar. Bey sem modelo 3D fica com a imagem de sempre. Vale no próximo Tab.', aviso: 'só desenho' },
  { id: 'efeitos-3ds', grupo: 'ds3', nome: 'Efeitos do 3DS', chave: 'arcade.ds3.efeitos', ligar: 1, // claude---(leva-efeitos-sons)
    frase: 'Os 13 efeitos do jogo do 3DS por cima do look de impacto: faíscas nos choques, onda de choque no forte e no ring out, vento do giro, rastro da corrida e aura em rajada. Só enfeita: a física é a mesma. Desligado, o visual é o de antes.' },
  { id: 'sons-3ds', grupo: 'ds3', nome: 'Sons do 3DS', chave: 'arcade.ds3.sons', ligar: 1, // claude---(leva-efeitos-sons)
    frase: 'Troca os sons da batalha pelos do jogo do 3DS: batidas por força, parede, lançamento, parou, ring out e torcida. O zumbido do giro e a música de vitória ficam de fora. Precisa de npm run sfx uma vez.',
    aviso: 'a torcida no fim pode ser parte do que você cortou em 03-10 (música de vitória com torcida)' },
  // claude---(lancamento-forca)
  { id: 'lancador-forca', grupo: 'lancamento', nome: 'Força do lançamento', chave: 'arcade.lancador.ligado', ligar: 1,
    numeros: ['arcade.lancador.forcaJogador'],
    frase: 'A força do puxão muda o giro e a velocidade de saída de cada lado. O jogador usa o ajuste abaixo; a CPU escolhe pelo tipo do bey e pelo nível.' },
  { id: 'lancador-3d', grupo: 'visual', nome: 'Lançador 3D', chave: 'arcade.lancador3d.ligado', ligar: 1, // claude---(leva-lancador-cenario)
    frase: 'Na contagem, um lançador azul e branco (o do Thingiverse 6092199) segura cada bey no ponto de lançamento, virado para a mira. No GO o ripper é puxado e o lançador sobe, recua e some.',
    aviso: 'só desenho: vale a partir da próxima rodada' },
  // claude---(leva-lancador-cenario)
  { id: 'cenario-3ds', grupo: 'visual', nome: 'Cenário do 3DS em volta do estádio', chave: 'arcade.cenario.escolha', ligar: 1,
    frase: 'Escolha o fundo (bg1 a bg6 e o da demo do 3DS): chão, parede panorâmica e céu envolvem o estádio e a mesa. Vale na hora e não muda a física.',
    opcoes: [{ valor: 0, nome: 'Nenhum', frase: 'a cena de antes' }, ...CENARIOS_3DS.map((c) => ({ valor: c.valor, nome: c.nome, frase: c.frase }))] },
  { id: 'giro-parede', grupo: 'giro', nome: 'Giro perdido na parede', chave: 'arcade.giro.parede', ligar: 1, // claude---(perda-de-giro)
    frase: 'A roda raspando a parede do estádio perde giro com o mesmo desconto da ponta (fica 60% da perda). Hoje é o único contato sem desconto.' },
  { id: 'teto-devolucao', grupo: 'giro', nome: 'Giro nunca sobe sozinho', chave: 'arcade.giro.teto', ligar: 1, // claude---(teto-devolucao)
    frase: 'O desconto do Arcade (ponta, parede e batida) só repõe giro perdido: nunca deixa o bey ganhar giro. Corrige o bey parado no centro que ganhava rpm com o eixo firme.' },
  // claude---(ima-centro)
  { id: 'ima-centro', grupo: 'ima', nome: 'Ímã do centro', chave: 'arcade.imaCentro.ligado', ligar: 1,
    numeros: ['arcade.imaCentro.aceleracao', 'arcade.imaCentro.inicio', 'arcade.imaCentro.vReferencia'],
    frase: 'Puxa para o centro quem passa de 60% do raio do estádio, mais forte em quem corre em volta da borda (o L-Drago colado na parede).' },
  // claude---(triangulo-tipos) claude---(triangulo-tipos-2) claude---(opcoes-j) as 3 regras numa linha, com o conjunto medido
  // (docs/agentes/nuvem/triangulo-tipos-2-resultado.md, "Valores recomendados": 2 das 3 setas na meta)
  { id: 'triangulo', grupo: 'atributos', nome: 'Triângulo dos tipos', chave: 'arcade.triangulo.ligado', ligar: 1,
    conjunto: {
      'arcade.triangulo.ganho': 3, 'arcade.triangulo.vReferencia': 0.5, 'arcade.triangulo.pressao': 0.4, 'arcade.triangulo.janela': 1.5,
      'arcade.triangulo.desgaste': 0.3,
    },
    numeros: ['arcade.triangulo.ganho', 'arcade.triangulo.pressao', 'arcade.triangulo.desgaste'],
    frase: 'Ataque vence stamina, stamina vence defesa, defesa vence ataque. Liga as 3 regras com os valores medidos: '
      + 'o choque de quem vem correndo tira mais giro, choques seguidos em pouco tempo tiram cada vez mais, e empurrar devagar sem acertar gasta giro de quem tem DEF alta.' },
  // claude---(atributos-v3) claude---(opcoes-j) a frase sem a fórmula por tipo e o modelo dos status
  { id: 'atributos-v3', grupo: 'atributos', nome: 'Atributos v3 (notas de 0 a 10)', chave: 'arcade.atributos.modelo', ligar: 1,
    numeros: ['arcade.atributos.notaK'],
    frase: 'Cada peça tem uma nota de 0 a 10 e o ajuste por bey também é em nota. Dano moderado, perda de giro parada normalizada e SPD neutro. Vale no lugar do piso e do teto dos atributos.' },
  // claude---(janela-j) o pedido do dono para o ring-out: o coice base do choque como número (1 = desligado), com a velocidade mínima e o rearme ao lado
  { id: 'coice-base', grupo: 'atributos', nome: 'Coice base do choque', chave: 'arcade.atributos.coiceBase', ligar: 2, soNumero: true, desligadoEm: 1,
    numeros: ['arcade.atributos.coiceVmin', 'arcade.atributos.coiceRearme'],
    frase: 'Todo choque entre beys empurra mais: o 1º instante do choque é multiplicado por este número. Mais alto = mais ring-out. '
      + '1 = desligado, como hoje; a faixa medida vai de 1 a 5 e o slider deixa passar disso. Só vale com o Atributos v3 ligado.' },
  // claude---(balanceamento-v3) claude---(opcoes-j) recuo, inclinação e elástico numa linha, com o conjunto medido (e20massa: nenhum bey passa de 72%)
  { id: 'equilibrio-massa', grupo: 'atributos', nome: 'Equilíbrio entre beys', chave: 'arcade.equilibrio.elastico', ligar: 20,
    conjunto: { 'arcade.equilibrio.tetoElastico': 0.1, 'arcade.equilibrio.recuo': 2, 'arcade.equilibrio.inclinacao': 2 },
    numeros: ['arcade.equilibrio.recuo', 'arcade.equilibrio.inclinacao', 'arcade.equilibrio.tetoElastico'],
    frase: 'O duelo fica mais parelho entre beys de massa diferente: o choque joga o leve menos longe e o inclina menos, e quem passa de 10% de vantagem '
      + 'de giro sobre o outro perde giro mais depressa. Liga as 3 regras com os valores medidos (nenhum bey passa de 72%).' },
  // claude---(volta-estabilidade) o dono quer a Firmeza de volta (04-10-2026)
  // claude---(opcoes-j) o Eixo firme saiu daqui: a chave fica no Ajuste fino > Cambaleio (Firme = 100). A Firmeza só tem esta linha
  { id: 'firmeza-cone', grupo: 'estabilidade', nome: 'Firmeza no cone', chave: 'arcade.estabilidade.firmeza', ligar: 3, doTuning: true,
    frase: 'O bey volta para dentro do cone da ponta em vez de inclinar até 10°, sem estacionar no centro. '
      + 'A Facilidade de ring-out do Ajuste fino não mexe nela (só na atração).' },
];

/** Ligado quando passa do limiar: 0,5 nos interruptores 0/1 (como o jogo os lê), qualquer valor acima de zero nos graduados. */
export const ligadoEm = (i: ItemTeste, valor: number | undefined): boolean => (
  i.desligadoEm !== undefined ? Math.abs((valor ?? i.desligadoEm) - i.desligadoEm) > 1e-9 : (valor ?? 0) >= (i.ligar === 1 ? 0.5 : 1e-9)
);

/** O valor que o interruptor põe ao ligar. */
export const valorLigado = (i: ItemTeste, tuning: number | undefined): number => (i.doTuning && tuning !== undefined && tuning > 0 ? tuning : i.ligar);

/**
 * claude---(j-ajustes) sem item no Em teste, mas a sensação não as liga quando estão em 0 (Realista, ou o dono zerou no Ajuste fino): o que o antigo
 * interruptor garantia
 */
export const SENSACAO_SO_SE_LIGADAS: readonly string[] = ['arcade.estabilidade.amortecimento', 'arcade.estabilidade.firmeza'];

/**
 * claude---(batalha-ativa) as chaves `controles.*` do Em teste que não terminam em `.ligado` (também viram interruptor na janela J). Os `numeros` ficam de
 * fora: são valor, não golpe.
 */
export const CHAVES_DE_CONTROLES_EM_TESTE: ReadonlySet<string> = new Set(EM_TESTE.filter((i) => i.chave.startsWith('controles.')).map((i) => i.chave));

/** claude---(painel-j-limpeza) o que o Atributos v3 passa por cima (src/content/atributos-arcade.ts e arcade-status.ts): com ele ligado, a janela avisa */
const ANULADAS_PELO_V3: ReadonlySet<string> = new Set(['arcade.atributos.pisoAtributo', 'arcade.atributos.tetoAtributo']); // claude---(opcoes-j)
export const anuladaPeloV3 = (
  chave: string, valores: Readonly<Record<string, number>>
): boolean => ANULADAS_PELO_V3.has(chave) && (valores['arcade.atributos.modelo'] ?? 0) >= 0.5;
