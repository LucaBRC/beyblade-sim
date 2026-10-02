# sim/tips
Um `TipModel` por forma de ponta: diz onde a ponta toca o chão (ponto, normal, penetração, raio do contato e pressão, uniforme ou Hertz; o raio de giro sai deles).
<!-- claude---(contensou) -->
Depende de: `core`, `sim/corpo`, `sim/chao`.
Estender: arquivo novo aqui + 1 linha em `index.ts` (o tsc acusa forma sem modelo) + teste em `tests/sim/pontas.test.ts`.
O atrito e a restituição vêm do `BeySpec`; o modelo só cuida da geometria do apoio.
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
