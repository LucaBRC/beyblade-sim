// claude---(catalogo)
// Camada arcade: os botões de jogo num lugar só. O sim não conhece este arquivo; o content compila os números para
// BeySpec, Arena e o giro do lançador. Lista de todos os números de data/: docs/parametros.md (gerado, `npm run catalogo`).
// Valor padrão = a física de hoje (os replays não mudam). Mudar um botão aqui muda o jogo; mude também o tuning se
// precisar de um ponto dentro da faixa.
//
// Botões de jogo que MORAM em outro arquivo, marcados `design` (o catálogo os lista na seção "botões de jogo"):
// contato do estádio (data/estadios/bb10.ts), raioGiro das pontas (data/parts/tips/), arFormato (data/fisica.ts).
// A escala do estádio fica em data/estadios/bb10.ts (Medida `dump-3ds`); um botão de escala de jogo exige o esquema
// aceitar faixa `design` nela (pendente).
import { faixa, faixaRpm, fonte } from '../src/content/autoria.ts';

export default {
  lancador: {
    // O padrão é a faixa real do tacômetro laser da WBO; a camada arcade pode passar disso (aumente o max).
    // data/fisica.ts aponta para este valor: a bancada e a batalha continuam lendo `fisica.lancadorRpm`.
    rpmMax: faixaRpm(4000, 5500, fonte('wbo', 'tacômetro laser WBO; pesquisa-codex', 'camada arcade: pode passar da faixa real')),
    // Fração do giro máximo no puxão mais fraco e no mais forte (sem consumidor no sim ainda: só o content compila).
    forcaMin: faixa(0.3, 0.9, fonte('design', 'arcade: puxão mais fraco do lançador', 'padrão 60% (meio da faixa)')),
    forcaMax: faixa(0.8, 1.2, fonte('design', 'arcade: puxão mais forte do lançador', 'padrão 100% (meio da faixa); acima de 1 passa do giro máximo')),
  },
  // claude---(arcade-choque) só a batalha aplica estes dois (src/content/compilar-arcade.ts); a bancada, a calibração, a
  // fidelidade e os replays rodam a física pura. Valor de partida em data/tuning/arcade.ts (o painel F1 salva lá).
  choque: {
    // Força normal máxima do par bey × bey, N: os pontos do par dividem F·dt por passo (src/sim/arcade.ts). Sem ela, o
    // 1º choque é instantâneo e joga longe: 67% dos duelos acabam em ring out até 1,5 s depois dele. 50 N → 13%;
    // 75 N → 20%; 100 N → 36%; 125 N → 46% (03-10-2026, 135 duelos; vault claude/beyblade/fisica/primeiro-choque).
    // Menor = choque mais macio. Abaixo de 40 N a sobreposição que sobra passa de alguns mm (os beys se atravessam).
    forca: faixa(40, 125, fonte('design', 'arcade: a porrada do 1º choque (pedido dele em 03-10-2026)', 'medida: 50 N → 13% de ring out no 1º choque; 75 N → 20%; 100 N → 36%; sem teto → 67%')),
  },
  giro: {
    // Multiplica o arrasto do ar de cada bey (1 = a física calibrada; menor = o giro dura mais). O ar é a maior parte da
    // perda de giro na maioria dos beys; nas pontas de ataque (RF, R2F) é o atrito da ponta, que este botão não mexe.
    ar: faixa(0.2, 1, fonte('design', 'arcade: o giro dura mais (pedido dele em 03-10-2026: "o rpm cai muito rápido")', 'Rock Leone sozinho aos 30 s: 263 rad/s com o ar, 479 sem')),
    // Do giro que o contato da ponta com o chão tira num passo, a fração que fica (1 = a física; menor = a ponta gasta
    // menos giro). Não mexe em como a ponta anda. É o que mata as pontas de ataque: Galaxy R2F sozinho para a 19 s;
    // com 0,2, gira 273 rad/s aos 20 s. Storm RF aos 20 s: 90 rad/s → 361 com 0,2.
    ponta: faixa(0.2, 1, fonte('design', 'arcade: a ponta gasta menos giro (pedido dele em 03-10-2026: o Galaxy de ponta de borracha morre rápido)', 'Galaxy W105R2F sozinho: para a 19 s; com 0,2, 273 rad/s aos 20 s')),
    // Da queda do giro numa batida bey × bey, a fração que fica (1 = a física; 0,5 = metade volta). Não muda o empurrão
    // nem o giro que um bey rouba do outro (só devolve perda).
    pancada: faixa(0, 1, fonte('design', 'arcade: as batidas drenam menos giro (pedido dele em 03-10-2026)', 'só devolve giro ao longo do eixo; empurrão e recuo ficam físicos')),
  },
  // claude---(arcade-feel) só a batalha aplica (src/sim/arcade-estabilidade.ts); valor de partida em data/tuning/arcade.ts
  estabilidade: {
    // Quanto o bey se endireita sozinho, 1/s: o eixo volta para a vertical e o balanço (precessão) some. Na física
    // pura, os 10° do lançamento ficam a batalha inteira (p50 5–7° aos 10 s). 10 beys sozinhos, p50 da inclinação aos
    // 1 s / 2 s: sem, 9° / 7°; com 0,5, 6° / 3°; com 1, 3° / 1°; com 1,5, 2° / 0,5°. Age inteira acima de 300 rad/s e some
    // com o giro: no fim da vida o bey bamboleia e tomba como antes.
    // O preço: o bey em pé não desenha a flor, e a batalha para. Velocidade média dos 2 beys de 3 a 10 s (4 pares,
    // p50): 0,25 m/s sem; 0,09 com 0,5; 0,006 com 1; 0,001 com 1,5 (os dois estacionam no centro). As pontas de
    // ataque sozinhas até andam mais em pé (Storm 0–3 s: 0,68 → 0,84 m/s com 1,5); o stamina para. A tração não compensa.
    firmeza: faixa(0, 6, fonte('design', 'arcade: o bey inclina e balança menos (pedido dele em 03-10-2026)', 'medida: p50 da inclinação aos 1 s, 9° sem, 6° com 0,5, 2° com 1,5; a batalha para acima de 1')),
  },
  ponta: {
    // Quanto a ponta agarra o chão para andar (multiplica o atrito de translação da ponta; o atrito de giro dela fica).
    // Na prática: o bey derrapa menos e freia mais rápido o deslize. NÃO deixa o bey mais rápido: em pé, girando muito
    // mais rápido do que desliza, o atrito da ponta é um freio proporcional à velocidade (Contensou), e a tração só o
    // aumenta. Medida (média de 0–3 s, 3 sementes, física pura): Storm RF 0,68 → 0,62 m/s com 1,5 e 0,63 com 2; Galaxy
    // R2F 0,86 → 0,71 e 0,44. E custa giro aos 10 s (Storm 282 → 184 rad/s com 2). Por isso o padrão é 1 (a física).
    tracao: faixa(0.5, 2, fonte('design', 'arcade: a ponta agarra mais o chão (pedido dele em 03-10-2026: anda devagar)', 'medida: não acelera; Storm RF 0–3 s 0,68 → 0,62 m/s com 1,5; padrão 1')),
  },
  jogo: {
    // Quantos segundos da batalha passam por segundo na tela (não é física: o sim roda igual, só mais ticks por quadro).
    // 1,25 = tudo 25% mais rápido: as investidas, a flor, as batidas e o giro caindo. Acelera todos os beys por igual,
    // o que a firmeza e a tração não fazem. O replay roda sempre em 1; a câmera lenta (L) multiplica por cima.
    velocidade: faixa(1, 1.5, fonte('design', 'arcade: o jogo mais rápido (pedido dele em 03-10-2026: anda devagar pela arena)', 'tempo de sim por tempo real; não muda a física nem o replay')),
  },
};
