// claude---(a1-colunas)
// Camada arcade, parte 1: o lançador, o choque bey × bey e o giro (o resto está em data/arcade.ts).
import { faixa, faixaRpm, fonte } from '../src/content/autoria.ts';

export default {
  lancador: {
    // O padrão é a faixa real do tacômetro laser da WBO; a camada arcade pode passar disso (aumente o max). data/fisica.ts aponta para este valor: a bancada e
    // a batalha continuam lendo `fisica.lancadorRpm`.
    rpmMax: faixaRpm(4000, 5500, fonte('wbo', 'tacômetro laser WBO; pesquisa-codex', 'camada arcade: pode passar da faixa real')),
    // Fração do giro máximo no puxão mais fraco e no mais forte (sem consumidor no sim ainda: só o content compila).
    forcaMin: faixa(0.3, 0.9, fonte('design', 'arcade: puxão mais fraco do lançador', 'padrão 60% (meio da faixa)')),
    forcaMax: faixa(0.8, 1.2, fonte('design', 'arcade: puxão mais forte do lançador', 'padrão 100% (meio da faixa); acima de 1 passa do giro máximo')),
    // claude---(lancamento-forca) TOGGLE em teste (04-10-2026), desligado: a força de cada lado (fração entre forcaMin e forcaMax) escala o giro E a velocidade
    // de saída do lançamento. 0 = como antes (força 1 nos dois lados, mesmos hashes); 1 = liga. Medida: docs/agentes/nuvem/lancamento-forca-resultado.md
    ligado: faixa(
      0, 1,
      fonte(
        'design', 'toggle em teste (04-10-2026): 0 = desligado, como antes; 1 = a força do lançamento vale',
        'giro ×0,7 → ring out 35% → 8%; ×1,2 → 53% (arcade-batalha-resultado.md)'
      )
    ),
    // a força do jogador (lado 0, até a tela do mini-jogo existir): ajuste simples no painel; a CPU escolhe a dela (src/game/cpu-lancamento.ts)
    forcaJogador: faixa(
      0.6, 1.2,
      fonte(
        'design', 'arcade: a força que o jogador escolhe no lançamento (ajuste simples até a tela existir)',
        'presa entre forcaMin e forcaMax; 1 = o giro máximo, como antes'
      )
    ),
  },
  // claude---(arcade-choque) só a batalha aplica estes dois (src/content/compilar-arcade.ts); a bancada, a calibração, a fidelidade e os replays rodam a física
  // pura. Valor de partida em data/tuning/arcade.ts (o painel F1 salva lá).
  choque: {
    // Força normal máxima do par bey × bey, N: os pontos do par dividem F·dt por passo (src/regras/arcade.ts). Sem ela, o 1º choque é instantâneo e joga longe:
    // 67% dos duelos
    // acabam em ring out até 1,5 s depois dele. 50 N → 13%; 75 N → 20%; 100 N → 36%; 125 N → 46% (03-10-2026, 135 duelos). Menor = mais macio; abaixo de 40 N
    // os beys se atravessam.
    forca: faixa(
      40, 125,
      fonte(
        'design', 'arcade: a porrada do 1º choque (pedido dele em 03-10-2026)',
        'medida: 50 N → 13% de ring out no 1º choque; 75 N → 20%; 100 N → 36%; sem teto → 67%'
      )
    ),
  },
  giro: {
    // Multiplica o arrasto do ar de cada bey (1 = a física calibrada; menor = o giro dura mais). O ar é a maior parte da
    // perda de giro na maioria dos beys; nas pontas de ataque (RF, R2F) é o atrito da ponta, que este botão não mexe.
    ar: faixa(
      0.2, 1,
      fonte(
        'design', 'arcade: o giro dura mais (pedido dele em 03-10-2026: "o rpm cai muito rápido")', 'Rock Leone sozinho aos 30 s: 263 rad/s com o ar, 479 sem'
      )
    ),
    // Do giro que o contato da ponta com o chão tira num passo, a fração que fica (1 = a física; menor = a ponta gasta
    // menos giro). Não mexe em como a ponta anda. É o que mata as pontas de ataque: Galaxy R2F sozinho para a 19 s;
    // com 0,2, gira 273 rad/s aos 20 s. Storm RF aos 20 s: 90 rad/s → 361 com 0,2.
    ponta: faixa(
      0.2, 1,
      fonte(
        'design', 'arcade: a ponta gasta menos giro (pedido dele em 03-10-2026: o Galaxy de ponta de borracha morre rápido)',
        'Galaxy W105R2F sozinho: para a 19 s; com 0,2, 273 rad/s aos 20 s'
      )
    ),
    // Da queda do giro numa batida bey × bey, a fração que fica (1 = a física; 0,5 = metade volta). Não muda o empurrão
    // nem o giro que um bey rouba do outro (só devolve perda).
    pancada: faixa(
      0, 1,
      fonte('design', 'arcade: as batidas drenam menos giro (pedido dele em 03-10-2026)', 'só devolve giro ao longo do eixo; empurrão e recuo ficam físicos')
    ),
    // claude---(teto-devolucao) teto: TOGGLE, desligado (src/regras/arcade-conservar.ts). claude---(opcoes-j) o `conservar` saiu: o teto o cobre.
    // claude---(perda-de-giro) TOGGLE em teste (04-10-2026), desligado: 1 = o contato roda × tigela (o talude do BB-10) devolve (1 − giro.ponta) do giro que
    // tirou,
    // como a ponta e a batida; a parede era o único contato sem desconto (src/regras/arcade-contatos.ts, giroParede).
    parede: faixa(
      0, 1,
      fonte(
        'design', 'arcade: a raspada da roda no talude drena menos giro (0 = desligado, como antes)', 'toggle: desligado, o jogo é o de antes (mesmos hashes)'
      )
    ),
    teto: faixa(
      0, 1,
      fonte(
        'design', 'arcade: nenhuma devolução (ponta, parede, batida) deixa o giro de um bey subir no passo (0 = desligado, como antes)',
        'Storm Pegasus v2 × Rock Leone, semente 14 com os ajustes do dono: |L| +3,4% em 2 s parado no centro; ligado, cai'
      )
    ),
  },
};
