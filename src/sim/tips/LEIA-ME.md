# sim/tips
Um `TipModel` por forma de ponta: diz onde a ponta toca o chão (ponto, normal, penetração, raio do contato e pressão, uniforme ou Hertz; o raio de giro sai deles).
<!-- claude---(contensou) -->
Depende de: `core`, `sim/corpo`, `sim/chao`.
Estender: arquivo novo aqui + 1 linha em `index.ts` (o tsc acusa forma sem modelo) + teste em `tests/sim/pontas.test.ts`.
O atrito e a restituição vêm do `BeySpec`; o modelo só cuida da geometria do apoio.
<!-- claude---(sistema-4d) --> O modelo lê a ponta do 3º argumento de `contato(c, chao, ponta)`, a ativa da troca pelo giro (`sim/ponta-ativa.ts`);
sem ele, `c.spec.ponta`. Nunca leia `c.spec.ponta` por dentro: com troca, sairia a forma de um modo com o raio do outro.
<!-- claude---(disco-chao) -->
Ponta plana (`disco.ts` + `disco-fundo.ts`): o fundo vem do chão de verdade, não do plano tangente no centro. Busca o ponto do disco
mais fundo, (h − y)·n_y, na borda (16 direções, 6 bissecções do ângulo, 1 polimento pela parábola) e na face (centro + anel de 8 a a/2;
busca em padrão só se houver bossa > 10 µm sob o disco). O candidato de antes (borda baixa pela normal do centro) entra sempre, com
empate a favor dele: no plano e na rampa lisa o resultado é o de antes (≤ 1e-9, `tests/sim/disco-chao.test.ts`).
Direções da borda: os 4 eixos bissectados por soma normalizada (só sqrt, sem sin/cos; iguais em todo motor de JS).
Escolha das amostras: erro contra a referência densa (polar 120 × 720 + 8192 na borda + refino local) em 3002 poses reais da RF
perto do chão (BB-10 dado, ressalto e sem crista; física antiga e nova), 2626 com toque:

| amostragem | erro p99 (µm) | erro máx (µm) | toque perdido | avaliações/chamada |
|---|---|---|---|---|
| antes (plano tangente no centro) | 1085 | 1614 | 370 | 1 |
| borda 64, sem refino, sem face | 2,95 | 33,6 | 2 | 66 |
| borda 8 + 6 bissecções + parábola + face | 0,07 | 13,7 | 0 | 32 |
| **borda 16 + 6 bissecções + parábola + face (escolhida)** | 0,03 | 13,7 | 0 | 40 |
| borda 32 + 6 bissecções + parábola + face | 0,02 | 13,7 | 0 | 56 |
| borda 16 + 12 bissecções + parábola + face | 0,00 | 13,6 | 0 | 52 |
| borda 16 + 6 + parábola, sem face | 0,04 | 14,0 | 0 | 31 |

O máximo de ~14 µm são 2 poses no ressalto com 1,2 mm de penetração: a borda passa por um platô ondulado pelas quinas da grade
bilinear (1 mm) e acha um máximo local. 16 e não 8 direções: o mesmo erro nas poses reais, mas metade do arco entre amostras para
não escolher o lobo errado quando a borda cruza a crista duas vezes. Custo: ~40 avaliações de altura + normal por chamada.
Rodada 2: cada amostra é uma consulta só ao chão (`amostrarChao`: altura e normal juntas, nos mesmos bits, num rascunho do módulo,
sem alocar); replays iguais bit a bit. Micro-bench de `disco.contato` em 6 742 poses de dois duelos (máquina carregada, medianas
de 9 repetições intercaladas): antigo 0,33 µs, rodada 1 5,70 µs, rodada 2 4,13 µs. A normal sem a tangente do giro tem guarda:
se quase toda a normal do chão estiver na tangente (|resto|² ≤ 1e-12, só em chão degenerado), vale a normal crua.
<!-- claude---(ponta-johnson) -->
Transição face → borda (`disco.ts`, `fracaoCentroPressao`): a face é uma punção plana circular rígida inclinada sobre um
semi-espaço elástico (Johnson 1985, Contact Mechanics, cap. 5). M = k·θ com k = (4/3)·E*·a³ (`PontaSpec.rigidezInclinacao`,
do content: E* do par material da ponta × estádio, `src/content/rigidez-ponta.ts`). O ponto vai do centro ao ponto tocado
em e/a, com e = min(a, k·s/(m·g)); s é a falta de apoio (no plano, o seno da inclinação). Exato até a face descolar
(e = a/3, θt = N/(4·E*·a²)); daí ao teto, linear (aproximação). O raio do contato vai de a a raioGiro/(2/3) em e/a, sem
degrau. Plástico duro: e = a com s ~ 2e-5; RF (borracha): com s ~ 4e-3 (~0,25°). O k e o braço da borda usam o mesmo
`raio`. O cone rápido de ~4,7° (sen θ* = (I1/I3)·a/l) é física da quina rígida e fica.
<!-- claude---(docs-v1) -->
Raio da ponta plana (`PontaSpec.raio`, dado em `data/parts/tips/`): é o **fim da face plana** (a_face), não o raio externo da peça. É ele que
entra no k de Johnson, no braço da borda e na perda de giro em pé (μN·(2/3)·a). LF 2,66 mm (dump `BO_LF`, 2,4–2,8 por azimute; o
fundo é uma estrela de 6 pontas), RF faixa 1,73–2,05 mm (duas malhas STL; sem medida física, meio 1,89). O raio externo (LF 3,0;
RF 2,65) só desenha a peça.
