<!-- claude---(giro-ldrago) -->
# giro-ldrago: de onde sai a perda de giro do L-Drago Destroy F:S

Carimbo: `7be169e` (ferramenta nova, `npm run medir -- diag:giro-canais -- --sementes 10`). BB-10, bey **sozinho**, 8 s, 10 sementes, mesmo lançamento
perturbado para todos (início médio 4807 rpm). Valores em rpm perdidos, média das sementes; a soma dos canais fecha em início − fim (diferença 0,0 rpm).
"Talude" = contato do contorno com a tigela onde a normal do piso tem `y < 0,7` (a grade do BB-10 não tem parede analítica; aqui a rampa íngreme faz o papel).

## Física pura

| bey | início→fim | ponta | contorno: piso (borr/plást/metal) | contorno: talude (borr/plást/metal) | ar | % ticks com contorno no piso / no talude |
|---|---|---|---|---|---|---|
| **L-Drago Destroy F:S** | 4807→2062 (−2745) | 780 | 142 / 110 / 0 | **737 / 475 / 33** | 469 | 0,5 / 1,1 |
| Storm Pegasus 105RF (ataque) | 4807→2703 (−2104) | 1488 | 0 | 6 | 611 | 0 / 0 |
| Rock Leone 145WB (defesa) | 4807→3944 (−863) | 86 | 0 | 0 | 777 | 0 / 0 |
| Flame Libra T125ES (stamina) | 4807→3895 (−912) | 43 | 0 | 0 | 870 | 0 / 0 |

## Arcade (preset de hoje; `eixo` negativo = ganho da firmeza do eixo)

| bey | início→fim | ponta | contorno: piso (borr/plást) | contorno: talude (borr/plást/metal) | ar | eixo |
|---|---|---|---|---|---|---|
| **L-Drago Destroy F:S** | 4807→2254 (−2553) | 504 | 109 / 105 | **926 / 653 / 38** | 263 | −44 |
| Storm Pegasus 105RF | 4807→3970 (−837) | 350 | 0 | 16 | 487 | −16 |
| Rock Leone 145WB | 4807→4411 (−396) | 41 | 0 | 0 | 356 | −1 |
| Flame Libra T125ES | 4807→4377 (−430) | 18 | 0 | 0 | 413 | −1 |

Na rodada Arcade uma das 10 sementes do L-Drago saiu do estádio antes dos 8 s (a média inclui o trecho até a saída).

## Causa

1. **Não é a ponta, nem o ar.** A ponta F:S perde menos que a do Pegasus (780 × 1488 rpm) e o ar fica no meio dos controles. O excesso do L-Drago
   (≈ 1800 rpm além do Pegasus no Arcade; ≈ 1900 além do Libra) está inteiro nos canais do **contorno contra a tigela**: 1.100–1.600 rpm no talude + 200–250 no piso.
2. **O contorno do L-Drago toca a tigela e o dos controles não.** O L-Drago deriva para fora (raio médio ao centro 102 mm, máximo 159 mm; Pegasus 73/142,
   Leone 89/136, Libra 56/129) e o contorno dele é o mais largo (25,1 mm; controles 22,9–24,0 mm). No talude (r ≈ 160 mm, normal.y ≈ 0,5) o contorno encosta
   a ≈ 24–25 mm do eixo.
3. **Quem encosta primeiro são as aletas de PC e os frisos de borracha do core, não o aro de metal.** No contorno compilado, o raio máximo do PC é 25,0 mm e o da
   borracha 24,0 mm, ambos na faixa `y0 = 16 mm`; o aro de metal chega a 25,1 mm, mas na faixa `y0 = 18 mm`, 2 mm acima. Por isso, com o bey inclinado, o
   core (plástico + borracha) raspa o talude antes do metal (metal: só 6 ticks de contato). Borracha rende ≈ 11 rpm por tick de contato e PC ≈ 6 (atritos calibrados 0,245 e 0,100).
4. **Hipótese do anel HF:** não se aplica (esse bey não tem Energy Ring; o "HF" é do Meteo/Lightning). **Aletas de borracha:** parcialmente: borracha ≈ 880 de 2745 rpm
   (física) / 926+109 de 2553 (Arcade); o PC do core é outro tanto, 585 / 758.

Onde o código decide isso (nenhum foi alterado):
- atrito e giro de cada ponto do contorno: `src/sim/contato-chao.ts:30` (`contatoDoContorno`, `atrito: par.atrito`, `raioGiro: 0`), montado em `src/sim/contatos-passo.ts:86-96`;
- os coeficientes: `data/tuning/calibracao.ts:5-7` (metal 0,037, plástico 0,100, borracha 0,245 contra o BB-10) sobre `data/estadios/bb10.ts:7-10`;
- a geometria que sai mais baixa e larga que o aro: `data/parts/clear-wheels/l-drago-destroy.ts:8` (core PC + borracha) → `data/contornos/cw-l-drago-destroy.gerado.ts`,
  com a posição `clearWheelSobARoda` e `alturaDaRoda` em `data/beys/l-drago-destroy-f-s.ts:16-19` e o recorte da borracha em `pipeline/fontes-modelagem.ts:34-38`;
- a deriva para fora (por que só ele chega ao talude) não foi diagnosticada aqui.

## Contrafactual e ressalvas

`--metal` (borracha trocada por metal) **piorou** em vez de melhorar: −3252 rpm na física e −2674 no Arcade, porque o PC e o metal passam a raspar mais (talude 2,7%/4,9% dos ticks).
Ele não isola o efeito da borracha: muda também a trajetória. Os números por canal valem como orçamento de fato, não como prova de que tirar a borracha resolve.
Nada foi calibrado. Fidelidade, tolerâncias e replays não mudaram (a única mudança no sim é um campo de leitura em `ContatoGiro`, `src/sim/observador-giro.ts`).
