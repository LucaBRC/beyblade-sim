// claude---(a1-colunas)
// Camada arcade, parte 2: estabilidade, ponta, regras do jogo, vida, dano e atração (o resto está em data/arcade.ts).
import { faixa, fonte } from '../src/content/autoria.ts';

export default {
  // claude---(arcade-feel) só a batalha aplica (src/regras/arcade-estabilidade.ts); valor de partida em data/tuning/arcade.ts
  estabilidade: {
    // Quanto o bey se endireita sozinho, 1/s: o eixo volta para a vertical e o balanço (precessão) some. Na física pura, os 10° do lançamento ficam a batalha
    // inteira (p50 5–7° aos 10 s).
    // 10 beys sozinhos, p50 da inclinação aos 1 s / 2 s: sem, 9° / 7°; com 0,5, 6° / 3°; com 1, 3° / 1°; com 1,5, 2° / 0,5°. Age inteira acima de 300 rad/s e
    // some com o giro: no fim o bey tomba como antes.
    // O preço: o bey em pé não desenha a flor, e a batalha para. Velocidade média dos 2 beys de 3 a 10 s (4 pares, p50): 0,25 m/s sem; 0,09 com 0,5; 0,006 com
    // 1; 0,001 com 1,5 (os dois estacionam no centro). As pontas de ataque sozinhas até andam mais em pé (Storm 0–3 s: 0,68 → 0,84 m/s com 1,5); o stamina
    // para.
    firmeza: faixa(
      0, 6,
      fonte(
        'design', 'arcade: o bey inclina e balança menos (pedido dele em 03-10-2026)',
        'medida: p50 da inclinação aos 1 s, 9° sem, 6° com 0,5, 2° com 1,5; a batalha para acima de 1'
      )
    ),
    // claude---(firmeza-eixo) Quanto o eixo do bey vai para a direção do giro (L), 1/s: tira o cambaleio rápido (o eixo
    // rodando em volta do L a ~135 Hz, a borda da ponta plana rolando). O L e o giro ficam; a energia só cai. Medido
    // (Storm 105RF e Galaxy W105R2F, 6 sementes, giro > 350 rad/s): ângulo eixo × L p50 3,2° / 4,1° sem; 0,3° / 0,2° com
    // 30; 0,1° / 0,1° com 100; 0,0° / 0,1° com 300. Pedido dele (04-10-2026): "os dois pegasus cambaleiam".
    amortecimento: faixa(
      0, 300, fonte('design', 'arcade: o bey não cambaleia (pedido dele em 04-10-2026)', 'medida: ângulo eixo × L p50 3,2° → 0,1° com 100 (Storm 105RF, BB-10)')
    ),
    // claude---(cambaleio-folga) TOGGLE em teste do dono (04-10-2026), em graus: o amortecimento só age no excesso acima dessa
    // folga de cambaleio (ângulo eixo × L). 0 = desligado, como antes (age sempre). Ideia dele: "o jogo identificasse o
    // cambaleio e aplicasse uma força contrária". Medido (diag/cambaleio/folga.ts): com 1°, cambaleio p90 3,5–4,8° → 1,0–1,6°.
    folga: faixa(
      0, 3,
      fonte(
        'design', 'toggle em teste do dono (04-10-2026): 0 = desligado, como antes; 1° = só tira o cambaleio grande',
        'medida: cambaleio p90 3,5–4,8° → 1,0–1,6° com 1° (diag/cambaleio/folga.ts)'
      )
    ),
  },
  ponta: {
    // Quanto a ponta agarra o chão para andar (multiplica o atrito de translação da ponta; o atrito de giro dela fica).
    // Na prática: o bey derrapa menos e freia mais rápido o deslize. NÃO deixa o bey mais rápido: em pé, girando muito
    // mais rápido do que desliza, o atrito da ponta é um freio proporcional à velocidade (Contensou), e a tração só o
    // aumenta. Medida (média de 0–3 s, 3 sementes, física pura): Storm RF 0,68 → 0,62 m/s com 1,5 e 0,63 com 2; Galaxy
    // R2F 0,86 → 0,71 e 0,44. E custa giro aos 10 s (Storm 282 → 184 rad/s com 2). Por isso o padrão é 1 (a física).
    tracao: faixa(
      0.5, 2,
      fonte(
        'design', 'arcade: a ponta agarra mais o chão (pedido dele em 03-10-2026: anda devagar)',
        'medida: não acelera; Storm RF 0–3 s 0,68 → 0,62 m/s com 1,5; padrão 1'
      )
    ),
  },
  jogo: {
    // Quantos segundos da batalha passam por segundo na tela (não é física: o sim roda igual, só mais ticks por quadro).
    // 1,25 = tudo 25% mais rápido: as investidas, a flor, as batidas e o giro caindo. Acelera todos os beys por igual,
    // o que a firmeza e a tração não fazem. O replay roda sempre em 1; a câmera lenta (L) multiplica por cima.
    velocidade: faixa(
      1, 1.5,
      fonte(
        'design', 'arcade: o jogo mais rápido (pedido dele em 03-10-2026: anda devagar pela arena)',
        'tempo de sim por tempo real; não muda a física nem o replay'
      )
    ),
  },
  // claude---(arcade-regras) o modo Arcade (docs/superpowers/specs/2026-10-03-modo-arcade-design.md): HP = o giro real, dano assimétrico, stamina e atração. Só
  // a batalha aplica (src/regras/arcade-jogo.ts, compilar-arcade.ts); valores em data/tuning/arcade.ts.
  vida: {
    // "Mais HP": divide a perda passiva (ar + ponta) de todos os beys, por cima de giro.ar e giro.ponta. Não mexe no dano.
    hp: faixa(1, 3, fonte('design', 'arcade: mais HP para os beys (pedido dele em 03-10-2026)', 'HP = o giro real (ω); a barra é ω ÷ ω do lançamento')),
  },
  dano: {
    // Em cada tick de contato bey × bey, cada lado perde Δω = escalaDano · jn · ATK do outro / DEF próprio (jn em N·s, a soma
    // dos pontos do par). Por cima da perda física da batida (giro.pancada). Inspirado no beyblade-arena (dreno ∝ impacto ×
    // ataque / defesa, acervo/planos/inspiracao-arena-duracao-jogo.md §1.1).
    escalaDano: faixa(
      0, 6000,
      fonte(
        'design', 'arcade: o ataque tira mais giro do que leva (pedido dele em 03-10-2026: "o libra vai tomar mais")',
        'aceitação: Storm Pegasus × Flame Libra, o Libra perde ≥ 2× no mesmo choque'
      )
    ),
    // Teto do dano extra numa sequência de choque, fração do giro de lançamento do bey que apanha (o arena usa 20%).
    tetoDano: faixa(0.1, 0.3, fonte('design', 'arcade: ninguém morre numa batida só', 'beyblade-arena: MAX_SPIN_LOSS_PER_HIT = 0,2')),
    // s: o dano extra sobe de 0 a 100% (smoothstep) nesse tempo, contado do 1º choque (o arena conta do lançamento, 1,25 s).
    rampa: faixa(0.5, 2, fonte('design', 'arcade: o 1º choque não decide a rodada', 'beyblade-arena: SETTLE_TIME = 1,25 s')),
  },
  atracao: {
    // N: força horizontal que puxa um bey para o outro, sempre ligada no modo Arcade (cai a zero com os dois encostados).
    // Com ~40 g, 0,04 N dá ~1 m/s² (≈ uma rampa de 6°; a tigela do BB-10 tem ~15° perto da crista).
    forca: faixa(
      0, 0.1, fonte('design', 'arcade: os beys se atraem sempre um pouco (pedido dele em 03-10-2026)', 'força fraca e limitada; não liga fora do modo Arcade')
    ),
    familia: faixa(0, 1, fonte('design', 'claude---(busca-familia) toggle: 1 = cada bey busca o outro pelo peso da forma da ponta (ataque busca, stamina e defesa quase não; src/content/busca-familia.ts); 0 = a atração de hoje, igual nos dois', 'desligado: o padrão do jogo não muda')),
  },
};
