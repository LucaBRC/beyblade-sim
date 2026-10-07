// claude---(a1-colunas)
// Camada arcade, parte 4: o que só a tela lê (oficina, lançador 3D, cenário) e a partida (o resto está em data/arcade.ts).
import { faixa, fonte } from '../src/content/autoria.ts';

export default {
  // claude---(oficina-tela) a Oficina de combos (tecla O na seleção): monta um bey com peças de beys diferentes e salva. Só a tela lê
  // (src/tools/visao/oficina/); nada da física nem do hash. DESLIGADA por padrão (regra do dono: função nova só vira padrão depois que ele aprovar).
  // claude---(leva-lancador-cenario) o bloco em uma linha: o arquivo está no teto de 200
  oficina: {
    ligado: faixa(
      0, 1,
      fonte(
        'design', 'tela: liga a Oficina de combos na seleção (0 = desligada, 1 = ligada); só vira padrão depois que ele aprovar',
        'toggle: desligada, a seleção e o jogo são os de antes'
      )
    ),
  },
  // claude---(selecao-c-padrao) a tela de seleção é o layout C (duelo no topo, grade larga com busca; a de antes saiu a pedido do dono): só a tela lê
  selecao: {
    paleta: faixa(
      1, 3,
      fonte(
        'design', 'tela: as cores da tela de seleção (1 = neon ciano, 2 = brasa, 3 = galáxia)',
        'escolha de aparência: só desenho, sem física nem hash; mockups em renders/mockups/selecao-2026-10-06'
      )
    ),
    // claude---(variacoes-grade) as variações dos beys na grade: 0 = soltas (um cartão por bey, o padrão do dono), 1 = agrupadas por besta (o dropdown)
    variacoes: faixa(
      0, 1,
      fonte(
        'design', 'tela: variações na grade da seleção: 0 = soltas (cada bey no seu cartão), 1 = agrupadas por besta com o dropdown',
        'escolha de aparência: só desenho, sem física nem hash; padrão soltas porque o dono não gostou do dropdown (06-10-2026)'
      )
    ),
    // claude---(comparacao-3d) a comparação do Tab mostra cada bey de lado, em 3D (o glb real); 0 = desligado (padrão até ele aprovar)
    comparacao3d: faixa(
      0, 1,
      fonte(
        'design', 'tela: na comparação do Tab, cada bey em vista de lado (corpo inteiro) girando, do glb real; 0 = desligado, a imagem de antes',
        'toggle: desligado, a tela é a de antes; só desenho, sem física nem hash'
      )
    )
  },
  // claude---(leva-efeitos-sons) só a tela e o som leem (nada da física nem do hash)
  ds3: {
    efeitos: faixa(
      0, 1,
      fonte(
        'design',
        'tela: os 13 efeitos do 3DS (faíscas, onda de choque, vento, rastro, aura) por cima do look de impacto (0 = desligado, 1 = ligado); só vira padrão depois que ele aprovar',
        'toggle: desligado, o visual é o de antes'
      )
    ),
    sons: faixa(
      0, 1,
      fonte(
        'design', 'som: o conjunto de sons do 3DS no lugar dos do Gemini (0 = desligado, 1 = ligado); só vira padrão depois que ele aprovar',
        'toggle: desligado, os sons são os de antes'
      )
    )
  },
  // claude---(leva-lancador-cenario)
  lancador3d: {
    ligado: faixa(
      0, 1,
      fonte(
        'design', 'tela: o lançador 3D (Thingiverse 6092199) segura cada bey na contagem e recua no GO; 0 = desligado, como antes',
        'toggle: desligado, a tela é a de antes; só desenho, sem física nem hash'
      )
    )
  },
  cenario: {
    escolha: faixa(
      0, 7,
      fonte(
        'design', 'tela: cenário bg1 a bg6 ou o bg da demo do 3DS em volta do estádio; 0 = nenhum, 1 a 7 = o cenário',
        'toggle: desligado, a tela é a de antes; só desenho, sem física nem hash'
      )
    )
  },
  // claude---(sfx-bonitos) só o som: qual banco de sons a batalha toca; 0 = os de hoje (padrão até ele aprovar), 1 = o banco CC0 (Kenney)
  som: {
    banco: faixa(
      0, 1,
      fonte(
        'design', 'som: o banco de sons da batalha; 0 = os de hoje, 1 = o banco CC0 da Kenney; só vale depois de npm run sfx',
        'escolha de som: só áudio, sem física nem hash; só vira padrão depois que ele aprovar'
      )
    )
  },
  // claude---(ux-efeitos) só desenho: o efeito da batalha (tecla V) e a câmera orbital (tecla O); a J guarda a escolha, nada da física nem do hash
  visual: {
    efeito: faixa(
      0, 20,
      fonte(
        'design', 'tela: o efeito visual da batalha; 0 = o padrão (impacto arena), 1 em diante = a lista da tecla V (vfx/efeitos-lista.ts)',
        'escolha de aparência: só desenho, sem física nem hash; a faixa tem folga para os efeitos que entrarem'
      )
    ),
    cameraOrbital: faixa(
      0, 1,
      fonte(
        'design', 'tela: a câmera orbital (a câmera viva da tecla O) dá a volta no estádio e segue os beys; 1 = ligada, como hoje; 0 = câmera parada',
        'toggle: ligada como era; só desenho, sem física nem hash'
      )
    )
  },
  // claude---(batalha-serie-relogio) a partida ao vivo: série (F1) e relógio da rodada (F2). Só a tela e o placar leem (nada da física nem do hash); DESLIGADOS
  // por padrão (regra do dono: função nova só vira padrão depois que ele aprovar). Fonte: docs/agentes/nuvem/arcade-batalha-resultado.md §3.
  partida: {
    serie: faixa(
      0, 1,
      fonte(
        'design', 'tela: a batalha vira série (placar entre rodadas, fim da série, revanche); 0 = uma rodada e R recomeça, como antes',
        'toggle: desligado, o jogo é o de antes'
      )
    ),
    relogioS: faixa(
      0, 75,
      fonte(
        'design', 'tempo máximo da rodada, s (0 = sem relógio); acabado o tempo, vence a maior barra de giro (ω ÷ ω do começo) com folga, senão empate',
        'medida: docs/agentes/nuvem/batalha-serie-relogio-resultado.md'
      )
    ),
    folgaGiro: faixa(
      0.01, 0.2,
      fonte(
        'design', 'diferença mínima entre as barras de giro para o relógio dar vitória (fração do giro do começo); abaixo disso é empate e a rodada se repete',
        'doc arcade-batalha §3 (F2): 3 pontos'
      )
    ),
  },
};
