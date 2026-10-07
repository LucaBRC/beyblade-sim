// claude---(painel-j-limpeza)
// Nome e descrição, escritos para o dono, de cada número que a janela J mostra e que não tinha texto próprio (a fonte crua do catálogo
// aparecia no lugar), mais a linha curta (`CURTAS`) dos textos longos de textos.ts. A descrição é o hover; a curta é o que fica sob o nome.
// O F1 usa estes mesmos nomes (src/tools/ajustes/nomes.ts lê TEXTOS). Puro.
import type { Texto } from './textos.ts';

export const TEXTOS_NOVOS: Readonly<Record<string, Texto>> = {
  'arcade.vida.hp': { nome: 'Vida (HP) da batalha',
    descricao: 'Quanto o bey aguenta parado antes de perder giro: a perda do ar e da ponta é dividida por este número. 1 = como hoje; 2 = os beys giram o dobro do tempo; 3 = o triplo. A Duração do Ajuste fino mexe junto neste e no freio do ar.' },
  'arcade.dano.escalaDano': { nome: 'Dano extra por batida',
    descricao: 'Quanto giro a batida tira, por cima da perda física: quem bate com mais ATK tira mais de quem tem pouca DEF. 0 = só a física; 500 = o jogo de hoje; 2000 = o ataque decide a rodada rápido. Mesmo número do Ajuste fino > Dano por batida.' },
  'arcade.dano.tetoDano': { nome: 'Limite do dano extra',
    descricao: 'O máximo de giro que uma sequência de batidas pode tirar, como fração do giro de lançamento: 0,2 = ninguém perde mais de 20% do giro numa batida só. Mais alto: um ataque pode quase matar de uma vez.' },
  'arcade.dano.rampa': { nome: 'Tempo até o dano extra valer',
    descricao:
      'Segundos, contados do 1º choque, para o dano extra subir de 0 a 100%. Mais curto: o 1º choque já machuca; mais longo: o 1º choque não decide a rodada.'
    },
  'arcade.giro.conservar': { nome: 'Giro conservado na batida',
    descricao: 'Liga a regra que impede a batida de criar giro: quando um bey perde giro e o outro ganha (giros opostos, como L-Drago contra Pegasus), o ganho não passa do que o outro perdeu. 0 = como antes; 1 = ligado.' },
  'arcade.giro.teto': { nome: 'Giro nunca sobe sozinho',
    descricao:
      'Liga a regra que impede o desconto do Arcade (ponta, parede e batida) de fazer o giro subir: ele só repõe o que o bey perdeu. 0 = como antes; 1 = ligado.' },
  'arcade.atracao.forca': { nome: 'Atração entre os beys',
    descricao: 'Uma força fraca que puxa um bey para o outro, para eles se encontrarem em vez de girar longe. 0 = nenhuma; 0,02 N = como hoje; 0,1 N = puxão forte. Não age fora do Arcade.' },
  'arcade.atributos.pisoAtributo': { nome: 'Atributo mínimo (fórmula de hoje)',
    descricao: 'O menor valor que ATK, DEF ou STA pode ter na fórmula de hoje (1 = neutro). Mais baixo: os beys fracos ficam mais fracos. Não vale com o Atributos v3 ligado.' },
  'arcade.atributos.tetoAtributo': { nome: 'Atributo máximo (fórmula de hoje)',
    descricao: 'O maior valor que ATK, DEF ou STA pode ter na fórmula de hoje (1 = neutro). Mais alto: os beys fortes ficam mais fortes. Não vale com o Atributos v3 ligado.' },
  'arcade.atributos.modelo': { nome: 'Atributos v3 (notas de 0 a 10)',
    descricao: '0 = atributos de hoje; 1 = nota de 0 a 10 por peça, ajuste por bey em nota, dano moderado e perda de giro parada normalizada. Com ele ligado, valem o ATK e a DEF das notas e não valem os atributos pelo tipo, o piso, o teto nem o modelo dos status.' },
  'arcade.atributos.notaK': { nome: 'Força das notas',
    descricao: 'Quanto cada ponto de nota pesa: efeito = 1 + (nota − 5) × este número. Com 0,1: nota 0 vale 0,5; nota 5 vale 1; nota 10 vale 1,5. 0 = as notas não mudam nada. Só vale com o Atributos v3 ligado.' },
  'arcade.atributos.coice': { nome: 'Empurrão por ATK e DEF', // claude---(coice-v3)
    descricao: 'Com o Atributos v3 ligado: o ataque joga o outro mais longe no choque e a defesa segura o bey no lugar. 0 = desligado, 1 = normal, 2 = o dobro. Só vale com o Atributos v3 ligado.' },
  'arcade.atributos.coiceBase': { nome: 'Coice base do choque', // claude---(coice-base)
    descricao: 'Ganho de todo choque entre beys: o empurrão do 1º instante do choque é multiplicado por este número (ATK e DEF ainda somam por cima). Vale uma vez por impacto, não a cada passo. 1 = desligado, como hoje; 2 = o dobro; 5 = o máximo. Só vale com o Atributos v3 ligado.' },
  'arcade.atributos.coiceRearme': { nome: 'Tempo para o coice rearmar', // claude---(coice-base)
    descricao: 'Quantos passos (a 2 mil por segundo) o par precisa ficar sem se tocar para o coice base valer de novo. Maior: encostar e soltar rápido não repete o empurrão. Só vale com o Coice base ligado.' },
  'arcade.atributos.coiceVmin': { nome: 'Velocidade mínima do coice', // claude---(coice-base)
    descricao: 'Em m/s: o coice base só dispara se os beys se aproximavam pelo menos nesta velocidade. Menor: até o roçar empurra; maior: só a batida de frente. Só vale com o Coice base ligado.' },
  'arcade.status.modelo': { nome: 'Modelo dos status',
    descricao: '0 = como hoje. 1 = conserto mínimo: o dano extra usa uma razão só, ATK ÷ DEF, sem contar duas vezes. 2 = parcela do impulso: o dano divide o impulso entre os dois (2·ATK ÷ (ATK+DEF)), STA vira os segundos de vida e SPD vem da ponta. Não vale com o Atributos v3 ligado (ele já usa o 2).' },
  'arcade.status.handicapMassa': { nome: 'Handicap de massa',
    descricao: 'O bey leve toma menos dano de giro e o pesado toma mais, conforme a diferença de massa entre os dois. 0 = desligado, como hoje; 4 = o máximo (o leve toma até 60% menos, o pesado até 60% mais). Vale por cima de qualquer modelo.' },
  'arcade.equilibrio.recuo': { nome: 'Recuo por massa', // claude---(balanceamento-v3)
    descricao: 'O choque joga o bey leve menos longe e o pesado mais, conforme a diferença de massa (até 60% a menos ou a mais). 0 = desligado; 2 = o valor medido; 4 = o máximo.' },
  'arcade.equilibrio.inclinacao': { nome: 'Inclinação por massa', // claude---(balanceamento-v3)
    descricao:
      'O choque inclina menos o bey leve e mais o pesado, pela diferença de giro acumulado (momento angular). 0 = desligado; 2 = o valor medido; 4 = o máximo.'
    },
  'arcade.equilibrio.elastico': { nome: 'Equilíbrio entre beys', // claude---(balanceamento-v3)
    descricao: 'Quem passa da vantagem tolerada de giro sobre o outro perde giro mais depressa, proporcional ao excesso. 0 = desligado; 20 = o valor medido; 50 = o máximo.' },
  'arcade.equilibrio.tetoElastico': { nome: 'Vantagem tolerada', // claude---(balanceamento-v3)
    descricao: 'Quanto um bey pode girar acima do outro antes do Equilíbrio agir: 0,1 = 10% a mais. Só vale com o Equilíbrio entre beys ligado.' },
  'arcade.imaCentro.aceleracao': { nome: 'Força do ímã do centro',
    descricao: 'O puxão para o centro, em m/s², de quem está na borda do estádio. Mais alto: segura o L-Drago colado na parede, mas arrasta todo mundo. Só vale com o Ímã do centro ligado.' },
  'arcade.imaCentro.inicio': { nome: 'Onde o ímã começa',
    descricao: 'A distância do centro, como fração do raio do estádio, a partir da qual o ímã passa a puxar. 0,6 = nos 40% de fora; de lá para dentro não há força, então quem luta no meio não é freado.' },
  'arcade.imaCentro.vReferencia': { nome: 'Ímã mais forte em quem corre na borda',
    descricao: 'A velocidade em volta do centro (m/s) que dobra o puxão do ímã: quem corre colado na borda é segurado com força, quem está parado quase não é freado. Menor: o ímã reage a qualquer corrida.' },
  'arcade.triangulo.pressao': { nome: 'Pressão por choques repetidos', // claude---(triangulo-tipos-2)
    descricao: 'Cada choque que o bey tomou há pouco soma dano no próximo: 0,4 = +40% por choque recente, até 3 choques. 0 = desligado.' },
  'arcade.triangulo.janela': { nome: 'Quanto tempo um choque conta na pressão', // claude---(triangulo-tipos-2)
    descricao: 'Em segundos: depois disso, o choque tomado deixa de somar dano. Maior: a pressão dura mais. Só vale com a Pressão ligada.' },
  'arcade.triangulo.desgaste': { nome: 'Desgaste de empurrar sem bater', // claude---(triangulo-tipos-2)
    descricao:
      'O contato devagar e colado tira giro dos dois, mais de quem tem DEF alta; chegar batendo de frente não custa nada. 0 = desligado; 0,3 = o valor medido.'
    },
  'arcade.lancador.forcaJogador': { nome: 'Força do lançamento do jogador',
    descricao: 'A força do puxão do jogador, de 0,6 (fraco: giro e saída menores) a 1,2 (forte). 1 = o lançamento de hoje. A CPU não usa este ajuste: ela escolhe pelo tipo do bey e pelo nível. Só vale com a Força do lançamento ligada.' },
  'arcade.partida.folgaGiro': { nome: 'Diferença mínima para ganhar no relógio',
    descricao: 'No fim do relógio, vence a maior barra de giro só se passar da outra por esta fração do giro do começo (0,03 = 3 pontos de 100). Abaixo disso é empate e a rodada se repete. Só vale com o Relógio da rodada ligado.' },
  'arcade.ds3.efeitos': { nome: 'Efeitos do 3DS', // claude---(leva-efeitos-sons)
    descricao: 'Liga os 13 efeitos do jogo do 3DS por cima do look de impacto: faíscas nos choques, onda de choque no forte e no ring out, vento do giro, rastro da corrida e aura em rajada. 0 = como antes; 1 = ligado, a partir da próxima rodada.' },
  'arcade.ds3.sons': { nome: 'Sons do 3DS', // claude---(leva-efeitos-sons)
    descricao: 'Troca os sons da batalha pelos do jogo do 3DS (batidas, parede, lançamento, parou, ring out, torcida). 0 = os sons de hoje; 1 = os do 3DS, a partir da próxima rodada. Precisa de npm run sfx para gerar os arquivos.' },
  'arcade.selecao.variacoes': { nome: 'Variações na grade da seleção', // claude---(variacoes-grade)
    descricao: 'Como a grade da seleção mostra as variações da mesma besta. 0 = soltas: cada bey no seu cartão, sem dropdown (o padrão); 1 = agrupadas: um cartão por besta com o dropdown das variações. Vale na hora.' },
  'arcade.selecao.comparacao3d': { nome: 'Comparação do Tab em 3D', // claude---(comparacao-3d)
    descricao: 'Na comparação do Tab, mostra cada bey de lado em 3D (o glb real), o corpo inteiro girando devagar. 0 = a imagem de antes; 1 = a vista 3D, a partir do próximo Tab. Bey sem modelo fica com a imagem.' },
  'arcade.selecao.paleta': { nome: 'Cores da seleção no layout C', // claude---(selecao-c)
    descricao: 'As cores da tela de seleção nova: 1 = neon ciano (a de hoje); 2 = brasa; 3 = galáxia. Só vale com a Seleção no layout C ligada.' },
  'controles.cpu.nivel': { nome: 'Nível da CPU',
    descricao: '0 = a CPU de hoje; 1 = fácil; 2 = média; 3 = difícil (erra menos, reage mais rápido e escolhe a força do lançamento melhor). Só vale com a CPU usando golpes ligada.' },
};

/** A linha curta dos textos longos de textos.ts (o hover continua com o texto inteiro). */
export const CURTAS: Readonly<Record<string, string>> = {
  'arcade.giro.ar': 'Quanto o ar freia o giro. 1 = o ar real; menos = o giro dura mais, sobretudo nos de stamina e defesa. Não mexe no movimento.',
  'arcade.giro.ponta':
    'Quanto do giro que o atrito da ponta tira de verdade. Menos = a ponta gasta menos: as de borracha e as largas (RF, R2F, LF, WD) duram muito mais.',
  'arcade.giro.pancada':
    'Quanto do giro que a batida tiraria o bey perde de verdade. Menos = as batidas drenam menos e mais rodadas acabam em ring-out. Não muda o empurrão.',
  'arcade.ponta.tracao': 'Quanto a ponta agarra o chão para andar. 1 = a física. Mais tração não acelerou nenhum bey e gasta giro, por isso a faixa é curta.',
  'fisica.lancadorRpm':
    'O giro máximo do lançamento. Mais rpm: o bey dura mais e as batidas ficam mais fortes. Não é salvo pela janela: vale só até recarregar.',
};
