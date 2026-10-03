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
    // Força normal máxima do par bey × bey, N (src/sim/arcade.ts). Sem ela, o 1º choque é instantâneo e joga longe:
    // 67% dos duelos acabam em ring out até 1,5 s depois dele. 100 N → 35%; 50 N → 13% (03-10-2026, 135 duelos;
    // vault claude/beyblade/fisica/primeiro-choque). Menor = choque mais macio; 125 N já é quase a física pura.
    forca: faixa(25, 125, fonte('design', 'arcade: a porrada do 1º choque (pedido dele em 03-10-2026)', 'medida: 50 N → 13% de ring out no 1º choque; 100 N → 35%; sem teto → 67%')),
  },
  giro: {
    // Multiplica o arrasto do ar de cada bey (1 = a física calibrada; menor = o giro dura mais). O ar é a maior parte da
    // perda de giro na maioria dos beys; nas pontas de ataque (RF, R2F) é o atrito da ponta, que este botão não mexe.
    ar: faixa(0.2, 1, fonte('design', 'arcade: o giro dura mais (pedido dele em 03-10-2026: "o rpm cai muito rápido")', 'Rock Leone sozinho aos 30 s: 263 rad/s com o ar, 479 sem')),
    // Multiplica o torque de atrito de giro da ponta no chão (1 = a física; menor = a ponta gasta menos giro). Não mexe no
    // atrito que faz a ponta andar. É o que mata as pontas de ataque: Galaxy R2F sozinho morre a 19 s (29 s sem ar).
    ponta: faixa(0.2, 1, fonte('design', 'arcade: a ponta gasta menos giro (pedido dele em 03-10-2026: o Galaxy de ponta de borracha morre rápido)', 'Galaxy W105R2F sozinho: 19 s com tudo, 29 s sem ar')),
    // Da queda do giro numa batida bey × bey, a fração que fica (1 = a física; 0,5 = metade volta). Não muda o empurrão
    // nem o giro que um bey rouba do outro (só devolve perda).
    pancada: faixa(0, 1, fonte('design', 'arcade: as batidas drenam menos giro (pedido dele em 03-10-2026)', 'só devolve giro ao longo do eixo; empurrão e recuo ficam físicos')),
  },
};
