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

// claude---(atributos-tipo) valor de design congelado: faixa degenerada (min = max), que o esquema exige para a fonte `design`; sem tuning, sem slider
const fixo = (x: number, f: ReturnType<typeof fonte>) => faixa(x, x, f);

export default {
  lancador: {
    // O padrão é a faixa real do tacômetro laser da WBO; a camada arcade pode passar disso (aumente o max). data/fisica.ts aponta para este valor: a bancada e a batalha continuam lendo `fisica.lancadorRpm`.
    rpmMax: faixaRpm(4000, 5500, fonte('wbo', 'tacômetro laser WBO; pesquisa-codex', 'camada arcade: pode passar da faixa real')),
    // Fração do giro máximo no puxão mais fraco e no mais forte (sem consumidor no sim ainda: só o content compila).
    forcaMin: faixa(0.3, 0.9, fonte('design', 'arcade: puxão mais fraco do lançador', 'padrão 60% (meio da faixa)')),
    forcaMax: faixa(0.8, 1.2, fonte('design', 'arcade: puxão mais forte do lançador', 'padrão 100% (meio da faixa); acima de 1 passa do giro máximo')),
    // claude---(lancamento-forca) TOGGLE em teste (04-10-2026), desligado: a força de cada lado (fração entre forcaMin e forcaMax) escala o giro E a velocidade de saída do lançamento. 0 = como antes (força 1 nos dois lados, mesmos hashes); 1 = liga. Medida: docs/agentes/nuvem/lancamento-forca-resultado.md
    ligado: faixa(0, 1, fonte('design', 'toggle em teste (04-10-2026): 0 = desligado, como antes; 1 = a força do lançamento vale', 'giro ×0,7 → ring out 35% → 8%; ×1,2 → 53% (arcade-batalha-resultado.md)')),
    // a força do jogador (lado 0, até a tela do mini-jogo existir): ajuste simples no painel; a CPU escolhe a dela (src/game/cpu-lancamento.ts)
    forcaJogador: faixa(0.6, 1.2, fonte('design', 'arcade: a força que o jogador escolhe no lançamento (ajuste simples até a tela existir)', 'presa entre forcaMin e forcaMax; 1 = o giro máximo, como antes')),
  },
  // claude---(arcade-choque) só a batalha aplica estes dois (src/content/compilar-arcade.ts); a bancada, a calibração, a fidelidade e os replays rodam a física pura. Valor de partida em data/tuning/arcade.ts (o painel F1 salva lá).
  choque: {
    // Força normal máxima do par bey × bey, N: os pontos do par dividem F·dt por passo (src/regras/arcade.ts). Sem ela, o 1º choque é instantâneo e joga longe: 67% dos duelos
    // acabam em ring out até 1,5 s depois dele. 50 N → 13%; 75 N → 20%; 100 N → 36%; 125 N → 46% (03-10-2026, 135 duelos). Menor = mais macio; abaixo de 40 N os beys se atravessam.
    forca: faixa(40, 125, fonte('design', 'arcade: a porrada do 1º choque (pedido dele em 03-10-2026)', 'medida: 50 N → 13% de ring out no 1º choque; 75 N → 20%; 100 N → 36%; sem teto → 67%')),
    // claude---(teto-primeiro-choque) TOGGLE em teste: 0 = desligado, o teto vale em todo choque (achata a dependência da velocidade no
    // empurrão); 1 = o teto vale só no 1º choque de cada par (o de abertura, que dava ring out na hora) e depois o empurrão segue a velocidade real.
    soPrimeiro: faixa(0, 1, fonte('design', 'toggle em teste (04-10-2026): 0 = desligado, como antes; 1 = o teto só no 1º choque do par', 'medida: ver docs/agentes/nuvem/teto-primeiro-choque.md')),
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
    // claude---(ganho-giro) TOGGLE (04-10-2026), desligado: 1 = a devolução da batida só até a energia do par voltar à de antes do solver
    // (src/regras/arcade-conservar.ts; sem ele, em giros opostos, até +0,03 J por choque). claude---(teto-devolucao) teto: TOGGLE, desligado.
    // claude---(perda-de-giro) TOGGLE em teste (04-10-2026), desligado: 1 = o contato roda × tigela (o talude do BB-10) devolve (1 − giro.ponta) do giro que tirou,
    // como a ponta e a batida; a parede era o único contato sem desconto (src/regras/arcade-contatos.ts, giroParede).
    parede: faixa(0, 1, fonte('design', 'arcade: a raspada da roda no talude drena menos giro (0 = desligado, como antes)', 'toggle: desligado, o jogo é o de antes (mesmos hashes)')),
    conservar: faixa(0, 1, fonte('design', 'arcade: a devolução do giro da batida não cria energia (0 = desligado, como antes)', 'toggle: desligado, o jogo é o de antes (mesmos hashes)')),
    teto: faixa(0, 1, fonte('design', 'arcade: nenhuma devolução (ponta, parede, batida) deixa o giro de um bey subir no passo (0 = desligado, como antes)', 'Storm Pegasus v2 × Rock Leone, semente 14 com os ajustes do dono: |L| +3,4% em 2 s parado no centro; ligado, cai')),
  },
  // claude---(arcade-feel) só a batalha aplica (src/regras/arcade-estabilidade.ts); valor de partida em data/tuning/arcade.ts
  estabilidade: {
    // Quanto o bey se endireita sozinho, 1/s: o eixo volta para a vertical e o balanço (precessão) some. Na física pura, os 10° do lançamento ficam a batalha inteira (p50 5–7° aos 10 s).
    // 10 beys sozinhos, p50 da inclinação aos 1 s / 2 s: sem, 9° / 7°; com 0,5, 6° / 3°; com 1, 3° / 1°; com 1,5, 2° / 0,5°. Age inteira acima de 300 rad/s e some com o giro: no fim o bey tomba como antes.
    // O preço: o bey em pé não desenha a flor, e a batalha para. Velocidade média dos 2 beys de 3 a 10 s (4 pares, p50): 0,25 m/s sem; 0,09 com 0,5; 0,006 com 1; 0,001 com 1,5 (os dois estacionam no centro). As pontas de ataque sozinhas até andam mais em pé (Storm 0–3 s: 0,68 → 0,84 m/s com 1,5); o stamina para.
    firmeza: faixa(0, 6, fonte('design', 'arcade: o bey inclina e balança menos (pedido dele em 03-10-2026)', 'medida: p50 da inclinação aos 1 s, 9° sem, 6° com 0,5, 2° com 1,5; a batalha para acima de 1')),
    // claude---(firmeza-eixo) Quanto o eixo do bey vai para a direção do giro (L), 1/s: tira o cambaleio rápido (o eixo
    // rodando em volta do L a ~135 Hz, a borda da ponta plana rolando). O L e o giro ficam; a energia só cai. Medido
    // (Storm 105RF e Galaxy W105R2F, 6 sementes, giro > 350 rad/s): ângulo eixo × L p50 3,2° / 4,1° sem; 0,3° / 0,2° com
    // 30; 0,1° / 0,1° com 100; 0,0° / 0,1° com 300. Pedido dele (04-10-2026): "os dois pegasus cambaleiam".
    amortecimento: faixa(0, 300, fonte('design', 'arcade: o bey não cambaleia (pedido dele em 04-10-2026)', 'medida: ângulo eixo × L p50 3,2° → 0,1° com 100 (Storm 105RF, BB-10)')),
    // claude---(cambaleio-folga) TOGGLE em teste do dono (04-10-2026), em graus: o amortecimento só age no excesso acima dessa
    // folga de cambaleio (ângulo eixo × L). 0 = desligado, como antes (age sempre). Ideia dele: "o jogo identificasse o
    // cambaleio e aplicasse uma força contrária". Medido (diag/cambaleio/folga.ts): com 1°, cambaleio p90 3,5–4,8° → 1,0–1,6°.
    folga: faixa(0, 3, fonte('design', 'toggle em teste do dono (04-10-2026): 0 = desligado, como antes; 1° = só tira o cambaleio grande', 'medida: cambaleio p90 3,5–4,8° → 1,0–1,6° com 1° (diag/cambaleio/folga.ts)')),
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
  // claude---(arcade-regras) o modo Arcade (docs/superpowers/specs/2026-10-03-modo-arcade-design.md): HP = o giro real, dano assimétrico, stamina e atração. Só a batalha aplica (src/regras/arcade-jogo.ts, compilar-arcade.ts); valores em data/tuning/arcade.ts.
  vida: {
    // "Mais HP": divide a perda passiva (ar + ponta) de todos os beys, por cima de giro.ar e giro.ponta. Não mexe no dano.
    hp: faixa(1, 3, fonte('design', 'arcade: mais HP para os beys (pedido dele em 03-10-2026)', 'HP = o giro real (ω); a barra é ω ÷ ω do lançamento')),
  },
  dano: {
    // Em cada tick de contato bey × bey, cada lado perde Δω = escalaDano · jn · ATK do outro / DEF próprio (jn em N·s, a soma
    // dos pontos do par). Por cima da perda física da batida (giro.pancada). Inspirado no beyblade-arena (dreno ∝ impacto ×
    // ataque / defesa, acervo/planos/inspiracao-arena-duracao-jogo.md §1.1).
    escalaDano: faixa(0, 6000, fonte('design', 'arcade: o ataque tira mais giro do que leva (pedido dele em 03-10-2026: "o libra vai tomar mais")', 'aceitação: Storm Pegasus × Flame Libra, o Libra perde ≥ 2× no mesmo choque')),
    // Teto do dano extra numa sequência de choque, fração do giro de lançamento do bey que apanha (o arena usa 20%).
    tetoDano: faixa(0.1, 0.3, fonte('design', 'arcade: ninguém morre numa batida só', 'beyblade-arena: MAX_SPIN_LOSS_PER_HIT = 0,2')),
    // s: o dano extra sobe de 0 a 100% (smoothstep) nesse tempo, contado do 1º choque (o arena conta do lançamento, 1,25 s).
    rampa: faixa(0.5, 2, fonte('design', 'arcade: o 1º choque não decide a rodada', 'beyblade-arena: SETTLE_TIME = 1,25 s')),
  },
  atracao: {
    // N: força horizontal que puxa um bey para o outro, sempre ligada no modo Arcade (cai a zero com os dois encostados).
    // Com ~40 g, 0,04 N dá ~1 m/s² (≈ uma rampa de 6°; a tigela do BB-10 tem ~15° perto da crista).
    forca: faixa(0, 0.1, fonte('design', 'arcade: os beys se atraem sempre um pouco (pedido dele em 03-10-2026)', 'força fraca e limitada; não liga fora do modo Arcade')),
    familia: faixa(0, 1, fonte('design', 'claude---(busca-familia) toggle: 1 = cada bey busca o outro pelo peso da forma da ponta (ataque busca, stamina e defesa quase não; src/content/busca-familia.ts); 0 = a atração de hoje, igual nos dois', 'desligado: o padrão do jogo não muda')),
  },
  // claude---(ima-centro) "ímã do centro" (queixa do dono em 04-10-2026: "L drago destroy vs fusion hades 973229 (BB-10). o L drago
  // sempre está girando com tudo pra fora do stadium. e aquilo lá do imã não está funcionando direito"). Só a batalha aplica
  // (src/regras/arcade-ima.ts); DESLIGADO por padrão (regra dele, 04-10-2026: função nova só vira padrão depois que ele aprovar).
  // a = aceleracao · s² · (1 + v_t/vReferencia), s = (r/R − inicio)/(1 − inicio) em [0, 1], R = raio de fora do estádio.
  imaCentro: {
    ligado: faixa(0, 1, fonte('design', 'arcade: liga o ímã do centro (0 = desligado, 1 = ligado); só vira padrão depois que ele aprovar', 'toggle: desligado, o jogo é o de antes (mesmos hashes)')),
    // m/s²: puxão para o centro na parede com v_t = 0. O ímã bey × bey de hoje (atracao.forca = 0,02 N) dá ~0,5 m/s² e não
    // segura nada: o L-Drago de ponta plana corre colado na borda (r 136–146 mm) a 1,4–1,9 m/s, curva que pede v²/r ≈ 14 m/s².
    aceleracao: faixa(0, 40, fonte('design', 'arcade: o puxão para o centro na parede (queixa dele em 04-10-2026)', 'medida na semente 973229 (L-Drago Destroy F:S × Fusion Hades): v 1,4–1,9 m/s a r 136–146 mm')),
    // fração do raio de fora do estádio (arena.raioFora, BB-10: 185 mm) abaixo da qual não há força: o meio da arena fica livre.
    inicio: faixa(0.3, 0.9, fonte('design', 'arcade: onde o ímã começa, fração do raio do estádio', 'o L-Drago corre a 0,74–0,79 do raio de fora (BB-10)')),
    // m/s: velocidade tangencial que dobra a força (o que segura o bey correndo na borda sem frear quem está no meio).
    vReferencia: faixa(0.3, 3, fonte('design', 'arcade: a força cresce com a velocidade em volta do centro', 'o L-Drago corre a 1,4–1,9 m/s na borda')),
  },
  // claude---(arcade-status) TOGGLE em teste (04-10-2026), desligado: o modelo dos status ATK/DEF/STA/SPD (src/regras/arcade-status.ts). 0 = hoje; 1 = razão ATK/DEF contada uma vez (dano e recuo), STA só pelo ajuste do dono; 2 = parcela do impulso 2·ATK/(ATK+DEF), STA = a vida em s, ATK sem o termo da ponta. Em 1 e 2 o SPD (da ponta) liga a marcha. 3 e 4 existem só no documento.
  status: {
    modelo: faixa(0, 2, fonte('design', 'toggle em teste (04-10-2026): 0 = hoje; 1 e 2 = os protótipos dos status', 'medida: docs/agentes/nuvem/arcade-status-resultado.md')),
    // claude---(balanceamento-diag) TOGGLE em teste, desligado (0): handicap de massa no dano, f = 1 + β·(m_i − m_j)/(m_i + m_j) (src/regras/arcade-handicap.ts)
    handicapMassa: faixa(0, 4, fonte('design', 'toggle em teste (04-10-2026): 0 = hoje; β > 0 faz o bey leve tomar menos dano de giro e o pesado mais', 'medida: docs/agentes/nuvem/balanceamento-diag-resultado.md')),
  },
  // claude---(balanceamento-v3) TOGGLE em teste, desligado (0): equilibrio de massa no choque (src/regras/arcade-equilibrio.ts); o leve toma menos recuo e menos inclinação, o pesado mais (por massa e |L|, sem nome de bey)
  equilibrio: { recuo: faixa(0, 4, fonte('design', 'toggle em teste (04-10-2026): β do Δv horizontal do choque, f = 1 + β·(m_i − m_j)/(m_i + m_j); 0 = hoje', 'medida: docs/agentes/nuvem/balanceamento-v3-resultado.md')),
    inclinacao: faixa(0, 4, fonte('design', 'toggle em teste (04-10-2026): β do ΔL horizontal do choque, g = 1 + β·(|L_i| − |L_j|)/(|L_i| + |L_j|); 0 = hoje', 'medida: docs/agentes/nuvem/balanceamento-v3-resultado.md')),
    elastico: faixa(0, 50, fonte('design', 'toggle em teste (04-10-2026): κ (1/s) do teto de vantagem: quem passa do teto de giro sobre o outro perde giro; 0 = hoje', 'medida: docs/agentes/nuvem/balanceamento-v3-resultado.md')), tetoElastico: faixa(0, 1, fonte('design', 'fração acima do giro médio dos outros a partir da qual o elástico age', 'medida: docs/agentes/nuvem/balanceamento-v3-resultado.md')) },
  // claude---(triangulo-tipos) TOGGLE em teste (04-10-2026), desligado: o dano de giro cresce com a velocidade com que o atacante vinha (arcade-triangulo.ts): ×(1 + ganho·min(2, v/vReferencia)). Medida: docs/agentes/nuvem/triangulo-tipos-resultado.md
  triangulo: { ligado: faixa(0, 1, fonte('design', 'toggle em teste (04-10-2026): 0 = desligado, como antes; 1 = o triângulo ataque > stamina > defesa > ataque', 'toggle: desligado, o jogo é o de antes (mesmos hashes)')), ganho: faixa(0, 4, fonte('design', 'triângulo: quanto a velocidade de aproximação soma no dano de giro (0 = nada)', 'medida: docs/agentes/nuvem/triangulo-tipos-resultado.md')), vReferencia: faixa(0.2, 2, fonte('design', 'triângulo: m/s de aproximação que somam `ganho` no dano', 'o L-Drago corre a 0,9–1,9 m/s; Storm RF 0,7 m/s')),
    // claude---(triangulo-tipos-2) duas regras novas, chaves próprias (0 = desligada, hash e replays iguais; arcade-pressao.ts): pressão = choques repetidos furam a DEF; desgaste = contato lento/raso tira giro pela DEF própria
    pressao: faixa(0, 2, fonte('design', 'triângulo: ganho do dano por choque recente tomado (×(1 + ganho·choques na janela, até 3)); 0 = desligada', 'medida: docs/agentes/nuvem/triangulo-tipos-2-resultado.md')), janela: faixa(0.3, 4, fonte('design', 'triângulo: s em que um choque tomado ainda conta na pressão', 'choques do Arcade se repetem em ~1 s')), desgaste: faixa(0, 1, fonte('design', 'triângulo: fração do dano de giro que o contato lento tira de cada lado × DEF própria; 0 = desligada', 'medida: docs/agentes/nuvem/triangulo-tipos-2-resultado.md')), },
  // claude---(oficina-tela) a Oficina de combos (tecla O na seleção): monta um bey com peças de beys diferentes e salva. Só a tela lê (src/tools/visao/oficina/); nada da física nem do hash. DESLIGADA por padrão (regra do dono: função nova só vira padrão depois que ele aprovar).
  oficina: { ligado: faixa(0, 1, fonte('design', 'tela: liga a Oficina de combos na seleção (0 = desligada, 1 = ligada); só vira padrão depois que ele aprovar', 'toggle: desligada, a seleção e o jogo são os de antes')), }, // claude---(leva-lancador-cenario) o bloco em uma linha: o arquivo está no teto de 200
  ds3: { efeitos: faixa(0, 1, fonte('design', 'tela: os 13 efeitos do 3DS (faíscas, onda de choque, vento, rastro, aura) por cima do look de impacto (0 = desligado, 1 = ligado); só vira padrão depois que ele aprovar', 'toggle: desligado, o visual é o de antes')), sons: faixa(0, 1, fonte('design', 'som: o conjunto de sons do 3DS no lugar dos do Gemini (0 = desligado, 1 = ligado); só vira padrão depois que ele aprovar', 'toggle: desligado, os sons são os de antes')) }, // claude---(leva-efeitos-sons) só a tela e o som leem (nada da física nem do hash)
  lancador3d: { ligado: faixa(0, 1, fonte('design', 'tela: o lançador 3D (Thingiverse 6092199) segura cada bey na contagem e recua no GO; 0 = desligado, como antes', 'toggle: desligado, a tela é a de antes; só desenho, sem física nem hash')) }, cenario: { escolha: faixa(0, 7, fonte('design', 'tela: cenário bg1 a bg6 ou o bg da demo do 3DS em volta do estádio; 0 = nenhum, 1 a 7 = o cenário', 'toggle: desligado, a tela é a de antes; só desenho, sem física nem hash')) }, // claude---(leva-lancador-cenario)
  // claude---(batalha-serie-relogio) a partida ao vivo: série (F1) e relógio da rodada (F2). Só a tela e o placar leem (nada da física nem do hash); DESLIGADOS por padrão (regra do dono: função nova só vira padrão depois que ele aprovar). Fonte: docs/agentes/nuvem/arcade-batalha-resultado.md §3.
  partida: {
    serie: faixa(0, 1, fonte('design', 'tela: a batalha vira série (placar entre rodadas, fim da série, revanche); 0 = uma rodada e R recomeça, como antes', 'toggle: desligado, o jogo é o de antes')),
    relogioS: faixa(0, 75, fonte('design', 'tempo máximo da rodada, s (0 = sem relógio); acabado o tempo, vence a maior barra de giro (ω ÷ ω do começo) com folga, senão empate', 'medida: docs/agentes/nuvem/batalha-serie-relogio-resultado.md')),
    folgaGiro: faixa(0.01, 0.2, fonte('design', 'diferença mínima entre as barras de giro para o relógio dar vitória (fração do giro do começo); abaixo disso é empate e a rodada se repete', 'doc arcade-batalha §3 (F2): 3 pontos')),
  },
  // claude---(atributos-v3) ATK/DEF/STA: modelo 0 mantém as âncoras antigas; modelo 1 usa notas 0–10 das peças.
  atributos: {
    modelo: faixa(0, 1, fonte('design', 'atributos v3: 0 = atual; 1 = notas das peças e aplicação corrigida')), // claude---(atributos-v3)
    notaK: faixa(0, 0.18, fonte('design', 'v3: mult = 1 + (nota - 5) × k; padrão 0,1, faixa mantém mult positivo')), // claude---(atributos-v3)
    coice: faixa(0, 2, fonte('design', 'v3: intensidade do empurrão por ATK/DEF (ρ = 2·ATK/(ATK+DEF) em 1 + k·(ρ − 1)); 0 = desligado, só o empurrão físico')), // claude---(coice-v3)
    // claude---(atributos-tipo) FÓRMULA NOVA (opção A do plano de gameplay v2, §5; decisão do dono em 04-10-2026), atrás do toggle
    // `formulaTipo` (0 = a fórmula de hoje, o padrão; 1 = a nova, só depois do dono testar e aprovar): atributo = base do tipo
    // oficial + amplitude · tanh((bruto − mediana)/escala), preso em [presaMin, presaMax]. Os brutos são os mesmos da fórmula
    // de hoje. Bases, amplitude, faixa e âncoras são valores fixos (`fixo`, faixa de largura zero): sem tuning nem slider.
    formulaTipo: faixa(0, 1, fonte('design', 'arcade: liga a fórmula de atributos por tipo (base do tipo + tanh das peças); 0 = a de hoje', 'toggle do dono, 04-10-2026: desligado até ele aprovar')),
    amplitude: fixo(0.2, fonte('design', 'arcade: quanto as peças movem o atributo em volta da base do tipo (a tanh vai a ±1)', 'decisão do dono 04-10-2026, plano gameplay v2 §5 opção A')),
    presaMin: fixo(0.7, fonte('design', 'arcade: o menor atributo da fórmula por tipo', 'decisão do dono 04-10-2026: faixa 0,70–1,50')),
    presaMax: fixo(1.5, fonte('design', 'arcade: o maior atributo da fórmula por tipo', 'decisão do dono 04-10-2026: faixa 0,70–1,50')),
    baseAtaqueAtk: fixo(1.3, fonte('design', 'arcade: base do tipo ataque', 'decisão do dono 04-10-2026')),
    baseAtaqueDef: fixo(0.95, fonte('design', 'arcade: base do tipo ataque', 'decisão do dono 04-10-2026')),
    baseAtaqueSta: fixo(0.9, fonte('design', 'arcade: base do tipo ataque', 'decisão do dono 04-10-2026')),
    baseDefesaAtk: fixo(0.9, fonte('design', 'arcade: base do tipo defesa', 'decisão do dono 04-10-2026')),
    baseDefesaDef: fixo(1.3, fonte('design', 'arcade: base do tipo defesa', 'decisão do dono 04-10-2026')),
    baseDefesaSta: fixo(0.95, fonte('design', 'arcade: base do tipo defesa', 'decisão do dono 04-10-2026')),
    baseStaminaAtk: fixo(0.95, fonte('design', 'arcade: base do tipo stamina', 'decisão do dono 04-10-2026')),
    baseStaminaDef: fixo(0.9, fonte('design', 'arcade: base do tipo stamina', 'decisão do dono 04-10-2026')),
    baseStaminaSta: fixo(1.3, fonte('design', 'arcade: base do tipo stamina', 'decisão do dono 04-10-2026')),
    baseEquilibrioAtk: fixo(1.05, fonte('design', 'arcade: base do tipo equilíbrio', 'decisão do dono 04-10-2026')),
    baseEquilibrioDef: fixo(1.05, fonte('design', 'arcade: base do tipo equilíbrio', 'decisão do dono 04-10-2026')),
    baseEquilibrioSta: fixo(1.05, fonte('design', 'arcade: base do tipo equilíbrio', 'decisão do dono 04-10-2026')),
    // Âncoras CONGELADAS do catálogo de 46 beys em 04-10-2026 (npm run arcade:ancoras). Beys novos não as mudam; para renormalizar, rode o script e cole.
    medianaAtk: fixo(0.7521, fonte('design', 'arcade: a mediana do ATK bruto, catálogo de 46 beys, 04-10-2026')),
    escalaAtk: fixo(0.4135, fonte('design', 'arcade: a escala (IQR/1,349) do ATK bruto, catálogo de 46 beys, 04-10-2026')),
    medianaDef: fixo(1.1338, fonte('design', 'arcade: a mediana do DEF bruto, catálogo de 46 beys, 04-10-2026')),
    escalaDef: fixo(0.3044, fonte('design', 'arcade: a escala (IQR/1,349) do DEF bruto, catálogo de 46 beys, 04-10-2026')),
    medianaSta: fixo(33.0682, fonte('design', 'arcade: a mediana do STA bruto (vida em s), catálogo de 46 beys, 04-10-2026')),
    escalaSta: fixo(4.7025, fonte('design', 'arcade: a escala (IQR/1,349) do STA bruto (vida em s), catálogo de 46 beys, 04-10-2026')),
    pisoAtributo: faixa(0.5, 0.8, fonte('design', 'arcade: o menor atributo', 'faixa legível 0,6–1,6')),
    tetoAtributo: faixa(1.4, 2, fonte('design', 'arcade: o maior atributo', 'faixa legível 0,6–1,6')),
    empurraoTipo: faixa(0, 0.3, fonte('design', 'arcade: o tipo oficial (Beywiki) soma isto no atributo dele (equilíbrio: um terço em cada)', 'empurrão pequeno: as peças decidem')),
    limiteMin: faixa(0.2, 0.6, fonte('design', 'arcade: o menor valor que o ajuste do dono aceita', 'painel de ajuste (T4)')),
    limiteMax: faixa(2, 4, fonte('design', 'arcade: o maior valor que o ajuste do dono aceita', 'painel de ajuste (T4)')),
    // ATK bruto = μ da ponta × raio de contato (mm) [× pesoRedonda em bola e afiada] + pesoSmash × irregularidade da roda.
    // A ponta plana ou de borracha é a que anda e investe (RF, R2F, LF, Q); os dentes da roda são o que bate.
    atkBase: faixa(0, 0.5, fonte('design', 'arcade: ATK bruto que vira o piso', 'elenco: Flame Libra ~0,1')),
    atkTopo: faixa(1.2, 3, fonte('design', 'arcade: ATK bruto que vira o teto', 'elenco: Galaxy Pegasus R2F ~2,3')),
    pesoSmash: faixa(0, 10, fonte('design', 'arcade: quanto os dentes da roda somam no ATK', 'irregularidade 0,01 (Libra) a 0,12 (Lacerta)')),
    pesoRedonda: faixa(0, 1, fonte('design', 'arcade: quanto a ponta de bola ou afiada conta como agressão', 'ela não investe como a plana')),
    // DEF bruto = massa/40 g × (1 + pesoBorracha × fração de borracha do contorno) ± pesoForma (+ ponta de bola, firme;
    // − ponta afiada, que bambeia quando apanha: o dono, 03-10-2026, "o libra [...] tem pouca defesa").
    defBase: faixa(0.6, 1, fonte('design', 'arcade: DEF bruto que vira o piso', 'elenco: Flame Libra ~0,78 (afiada)')),
    defTopo: faixa(1.2, 2, fonte('design', 'arcade: DEF bruto que vira o teto', 'elenco: Diablo Nemesis 63 g ~1,6')),
    pesoBorracha: faixa(0, 2, fonte('design', 'arcade: a borracha do contorno absorve a batida', 'Rock Zurafa R145, Meteo L-Drago')),
    pesoForma: faixa(0, 0.5, fonte('design', 'arcade: a ponta de bola segura o centro; a afiada cede', 'defesa: B, WB, WD, JB, D; stamina: S, ES, MS, DS')),
    // STA bruto = vida em s (giro de 500 rad/s ÷ a perda passiva nele: ar + ponta, a mesma conta do sim).
    staBase: faixa(20, 30, fonte('design', 'arcade: vida (s) que vira o piso', 'elenco: Galaxy Pegasus R2F ~25 s')),
    staTopo: faixa(40, 50, fonte('design', 'arcade: vida (s) que vira o teto', 'elenco: Diablo Nemesis ~46 s')),
    staRelativa: faixa(0, 1, fonte('design', 'claude---(sta-relativa) arcade: STA relativo ao elenco, independente da calibração (src/content/atributos-arcade.ts) (decisão do dono, 05-10-2026: "STA relativo ao elenco")', 'desligado por padrão: o padrão do jogo não muda')),
  },
};
