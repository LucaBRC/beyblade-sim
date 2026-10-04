<!-- claude---(balanceamento-diag) -->
# Balanceamento do Arcade: diagnóstico e protótipo

Tarefa na nuvem `balanceamento-diag` (brief de 04-10-2026, noite). Branch `trilha/balanceamento-diag`. Nada muda no padrão do jogo.

## 1. Resumo

- **O domínio vem da física, não da conta dos status.** Com ATK = DEF = STA = 1 em todos os beys (`--neutro todos`), o Blitz Striker
  continua em **100%** (24–0) e o Grand Cetus em **8%** (2–22): os mesmos números de hoje. Os pares 100–0 vão de 25 para 20 de 46,
  dentro do ruído (±3,4 pares): **não é melhora**.
- **Massa e I3 explicam o ranking** (correlação com a taxa de vitória, 14 beys, status neutros: massa 0,77, I3 0,79; ponta, raio da ponta,
  atrito e l ≈ 0). Os 3 do topo pesam 50–53 g; os 3 do fundo, 37–39 g.
  O mecanismo (rastros, §4): com o mesmo giro de lançamento o bey pesado tem mais momento angular; nos choques o leve é jogado mais
  longe (Δv ∝ 1/m), **a inclinação dele sobe a 30–60° e a perda de giro pela ponta dispara** (círculo vicioso), enquanto o pesado fica
  em 3–10°. O dano extra do Arcade é igual nos dois lados (ρ = 1) e não explica nada.
- **A DEF correlaciona 0,67 com a taxa porque é derivada da massa** (`atributos-arcade.ts`: DEF = massa/40 g × (1 + peso·borracha) ± forma da ponta). Por isso zerar só a DEF (`def1`) não
  ajudou: tirou um status que acompanhava a física. Dois problemas diferentes:
  o **domínio do tipo ataque** (74% contra stamina) vem da camada de status (some com `todos`: a matriz vira stamina 58–61% contra todos);
  o **domínio de bey** (Blitz 100%, Cetus 8%) vem da física.
- **A suspeita antiga do Blitz Striker (ponta de borracha de raio 1,026 mm) não se sustenta.** O raio resolvido é 1,13 mm (a faixa do dado é
  1,026–1,225 mm, `data/parts/tips/rsf.ts`) e, **sozinho**, o Blitz é o bey com a **maior** perda de giro pela ponta dos seis (1236 rpm em
  15 s na física pura; Hades 183, Libra 76). A ponta de borracha é um custo dele, não a fonte da vantagem. A vantagem é a massa.
- **SPD isolado (modelo 2, λ = 0):** 100–0 24 de 46 contra 22 do modelo 2 com SPD (mesmo commit): **o SPD não mexe nos 100–0**; mexe nos
  tipos (desvio 7% → 9%) e no L-Drago/Mercury (§3).
- **Alavanca prototipada (handicap de massa no dano, toggle `arcade.status.handicapMassa`, desligado):** na força máxima (β = 4) os 100–0
  vão de 25 para 24, o desvio das taxas de 31% para 29%, pior–melhor de 8–100% para 13–96%. **Não resolve**: um ajuste no dano não alcança
  o que a física faz pela inclinação. Resultado negativo, honesto (§5).

Orçamento: ~85 min de CPU (acima dos ~70 do brief: a linha-base teve de ser refeita no HEAD, §6).

## 2. Controle: ATK = DEF = STA = 1 (46 pares × 6 sementes, preset Arcade, BB-10)

Mesmo código e mesmas sementes. A linha "hoje" foi refeita no HEAD (`8d966d1`) e dá **exatamente** a do §5 do arcade-status (`c93b653`):
a soleira e as outras mudanças entre os dois commits não mexeram nestes duelos.

| config | commit | pares 100–0 | desvio-padrão das taxas | pior–melhor bey | desvio médio tipo × tipo | sem vencedor | duração | pares < 4 s | ring-out / sleep-out / teto |
|---|---|---|---|---|---|---|---|---|---|
| hoje (modelo 0) | 8d966d1 | 25 (54%) | 31% | 8%–100% | 13% | 3% | 15,0 s | 5 | 21% / 76% / 3% |
| **modelo 0, `todos`** | 8d966d1 | **20 (43%)** | 29% | **8%–100%** | 8% | 3% | 16,6 s | 2 | 18% / 79% / 3% |
| modelo 2 | 8d966d1* | 22 (48%) | 31% | 17%–96% | 7% | 5% | 16,2 s | 6 | 29% / 66% / 5% |
| modelo 2, `todos` | 8d966d1 | 15 (33%) | 26% | 15%–96% | 10% | 5% | 18,1 s | 1 | 18% / 77% / 5% |

(`*`: só os arquivos do handicap, ainda sem commit e desligados; a mesma conta, bit a bit.)

Taxa por bey, modelo 0, hoje → `todos`: Blitz Striker 100% → 100%; Phantom Orion 92% → 100%; Hades Kerbecs 63% → 92%; Grand Cetus 8% → 8%;
Flame Libra 18% → 34%; Dark Wolf 17% → 26%. **O topo continua no topo e o Cetus continua apanhando**; o fundo sobe um pouco (Libra, Wolf).

Matriz tipo × tipo com `todos` (modelo 0): ataque 57% / 39% / 60% contra defesa / stamina / equilibrio; stamina 61% / 58% / 58% contra
ataque / defesa / equilibrio. Sem os status o ataque deixa de dominar e o stamina passa a ganhar (o oposto de hoje): o status de hoje
inclina o jogo para o ataque, a física (vida longa pelo giro) para o stamina.

Ruído: o desvio-padrão de uma contagem de pares 100–0 é ~3,4 pares; 25 → 20 não é distinguível.

## 3. SPD isolado (modelo 2 com λ = 0)

Como o λ da marcha é constante (`LAMBDA_SPD` em `arcade-status.ts`), a ferramenta ganhou uma chave **só de diagnóstico**
`arcade.status.semSpd = 1` (lida em `src/content/atributos-status.ts`, **não declarada** em `data/tuning`: o SPD de todos vira 1, e
`marchar` não faz nada com spd = 1, que é λ = 0).

| config | pares 100–0 | desvio das taxas | pior–melhor | desvio dos tipos | duração | ring-out |
|---|---|---|---|---|---|---|
| modelo 2 (com SPD) | 22 | 31% | 17%–96% | 7% | 16,2 s | 29% |
| modelo 2, λ = 0 | 24 | 31% | 8%–100% | 9% | 15,7 s | 27% |

O SPD não explica os 100–0 (22 contra 24, ruído). O que ele faz: sobe o pior de 8% para 17% e baixa o melhor de 100% para 96% (não verifiquei o SPD de cada bey), e mexe uns 2 pontos nos tipos. Mercury Anubis 33% (λ = 0) → 40% (com SPD); L-Drago 75% → 75%.

## 4. De onde vem a vantagem (topo e fundo)

Física de cada bey (`node src/tools/diag/balanceamento/fisica.ts`, tabela completa em `docs/medidas/balanceamento-diag/fisica.md`):

| bey | grupo | massa g | I3 g·cm² | l mm | ponta | r ponta mm | μ | r roda mm | ATK / DEF / STA | taxa (todos = 1) |
|---|---|---|---|---|---|---|---|---|---|---|
| Blitz Striker 100RSF | topo | 49,8 | 155,6 | 15,7 | borracha | 1,13 | 0,80 | 24,6 | 1,25 / 1,18 / 0,80 | 100% |
| Phantom Orion B:D | topo | 50,3 | 164,4 | 20,2 | bola, solta | 7,95 | 0,28 | 25,0 | 0,87 / 1,43 / 1,21 | 100% |
| Hades Kerbecs BD145DS | topo | 52,8 | 172,7 | 20,0 | afiada | 0,75 | 0,28 | 25,0 | 0,66 / 1,04 / 1,60 | 92% |
| Grand Cetus WD145RS | fundo | 37,2 | 108,0 | 21,8 | afiada (RS) | 1,21 | 0,80 | 23,3 | 0,72 / 0,78 / 0,63 | 8% |
| Flame Libra T125ES | fundo | 39,2 | 115,3 | 20,0 | afiada, solta | 0,75 | 0,28 | 24,0 | 0,60 / 0,64 / 1,38 | 34% |
| Dark Wolf DF145FS | fundo | 37,8 | 105,7 | 19,1 | afiada | 0,75 | 0,28 | 23,0 | 0,68 / 0,66 / 1,25 | 26% |

Correlação (Pearson, 14 beys do subconjunto, taxa com `todos`): **massa 0,77; I3 0,79**; DEF 0,67; STA 0,26; ATK 0,22; raio da ponta 0,33;
atrito da ponta 0,03; l −0,08. Atenção: **massa e I3 são colineares** (I3/m só varia de 2,7 a 3,3 cm²), então os dados não separam
massa de I3: a leitura segura é "mais momento angular com o mesmo giro de lançamento".

Perda de giro sozinho (`npm run diag:giro-canais`, 4 sementes, 15 s, de 4910 rpm; `giro-canais.md`):

| bey | ponta | ar | roda × piso + parede | fim (física pura) | fim (Arcade) |
|---|---|---|---|---|---|
| Blitz Striker | 1236 | 1034 | 7 | 2632 | 3237 |
| Phantom Orion | 893 | 1036 | 334 | 2646 | 3277 |
| Hades Kerbecs | 183 | 1208 | 7 | 3512 | 4311 |
| Grand Cetus | 998 | 1238 | 0 | 2674 | 2756 |
| Flame Libra | 76 | 1485 | 0 | 3349 | 4125 |
| Dark Wolf | 214 | 1369 | 0 | 3327 | 4049 |

Sozinho, o Libra e o Wolf **aguentam mais** que o Blitz e o Orion (fim 3349 e 3327 rpm contra 2632 e 2646 na física pura): o fundo não perde
por ter pouca vida. Perde **nos choques**. Rastros de duelos com ATK = DEF = STA = 1 (`rastro.ts`; `rastros.md`):

- **Libra × Blitz** (sleep-out, 12,4 s): giros iguais até ~7 s (cada lado perde igual a cada choque); a inclinação do Libra sobe
  2° → 7° → 14° → 25° → 39° → 48° e a do Blitz fica em 1–16°. A partir de 8 s o Libra cai.
- **Cetus × Blitz** (sleep-out, 10,8 s): iguais até ~5 s; o Cetus vai a 29° aos 6 s e perde 895 rpm no segundo (o Blitz 680), e a 32° o giro
  vai a 239 rpm aos 10 s enquanto o Blitz tem 1385.
- **Wolf × Orion** (sleep-out, 13,0 s): iguais até 6 s; o Wolf passa de 20° a 33° e 62°; o Orion fica em 5–10°.

Leitura: a perda por choque é igual (ρ = 1, mesmo jn); o bey leve fica muito mais inclinado depois dos choques (o impulso empurra o corpo
leve com mais Δv) e, inclinado, a ponta (atrito 0,8 no Cetus e a ponta afiada rolando) gasta muito mais giro. Nos 14 beys 80% dos duelos
terminam em **sleep-out** (giro), não em ring-out. Isto é física (massa, momento angular, ponta) que a camada Arcade não pode mudar.

Os 100–0 de hoje, resumidos: o "bey pesado e com ponta que segura" vence o "leve" mesmo com status iguais; os status só reforçam (Blitz tem ATK 1,25,
Cetus 0,72).

## 5. Três alavancas só na camada arcade (nenhuma toca a física)

| # | alavanca | onde | o que ataca | custo | veredito |
|---|---|---|---|---|---|
| 1 | **Handicap de massa no dano**: o dano de giro do choque × f_i = 1 + β(m_i − m_j)/(m_i + m_j), preso em [0,4; 1,6]; o leve toma menos, o pesado mais | `src/sim/arcade-handicap.ts` + 1 gancho em `arcade-jogo.ts` | a diferença de massa, de forma automática (vem do dado, sem tabela por bey) | pequeno | **prototipada**; insuficiente sozinha (abaixo) |
| 2 | **Firmeza por massa**: a firmeza do eixo (`arcade-estabilidade.ts`) sobe no bey leve, na proporção do déficit de massa, e vale também na ponta de esfera | `arcade-estabilidade.ts`, `mundo.ts` (`firmarEixos`) | o **mecanismo** (a inclinação que dispara no leve) | médio; **ressalva do dono**: a firmeza foi tirada das pontas de esfera de propósito (o Ray Unicorno ficava parado, "você estragou o comportamento do ray stryker", 04-10); precisa de aprovação | **a mais promissora; não implementada** (decisão do dono) |
| 3 | **Teto de vantagem por duelo** ("elástico"): a perda passiva (ar + ponta) do bey que está à frente no giro sobe, e a do que está atrás desce, até um teto (ex.: ±15%), contando só o giro relativo dos dois | `compilar-arcade.ts` / `arcade-contatos.ts` (`ganchosDeGiro`) | o círculo vicioso de qualquer origem (massa, ponta, contorno), mas também **achata o valor do jogador habilidoso** | médio; muda a leitura do jogo (decisão do dono) | não implementada; é o que realmente comprime 100–0 |

(Uma tabela de fator por bey, calibrada pelos números destes 14 beys, **não** é uma das três: seria calibrar no conjunto de teste e quebra com
cada bey novo.)

### Medida da alavanca 1 (modelo 0, β = 4 = o teto do toggle; 46 pares × 6 sementes; commit `d96a8c2`)

| config | pares 100–0 | desvio-padrão das taxas | pior–melhor bey | desvio médio tipo × tipo | duração | pares < 4 s | ring-out / sleep-out / teto |
|---|---|---|---|---|---|---|---|
| hoje | 25 (54%) | 31% | 8%–100% | 13% | 15,0 s | 5 | 21% / 76% / 3% |
| **handicap β = 4** | **24 (52%)** | **29%** | **13%–96%** | 15% | 15,2 s | 3 | 20% / 77% / 3% |

Todas as diferenças estão dentro do ruído. Por bey (hoje → β = 4): Blitz 100% → 92%; Orion 92% → 79%; Hades 63% → 58%; Cetus 8% → 13%; Libra
18% → 18%; Wolf 17% → 15%. O topo cede um pouco, o fundo não sobe. Os tipos **pioram** (ataque × stamina 74% → 82%): o handicap de massa só
mexe no dano, e o ataque, com a DEF zerada pela física, ganha mais; a matriz está no `comparacao-status.md`.

Rastro de uma semente (Cetus × Blitz, todos = 1): β = 0 e β = 2 → o Blitz ganha (10,8 s e 10,1 s); β = 4 → o Cetus ganha uma vez (10,6 s);
Wolf × Orion não vira com β = 4 (o Orion ganha em 9,6 s, mais rápido). **β = 0 reproduz o rastro de hoje, bit a bit** (10,8 s e 13,0 s).

Conclusão da alavanca 1: não resolve, e o resultado é coerente com o §4: o dano extra é uma parte pequena da perda do bey leve; a maior
parte vem da inclinação, que o dano não toca. **Fica no repositório desligado**, como o 1º elemento de um conjunto (se o dono aprovar a
alavanca 2 ou 3, o handicap soma por cima).

## 6. O que o dono decide

1. **O que se quer equilibrar?** Os 94 de 255 pares 100–0 vêm da física (massa e momento angular). Os caminhos: (a) aceitar que beys
   pesados dominam e mostrar isso (status "legíveis", sem tentar compensar); (b) alavanca 2 ou 3, que mexem no jogo; (c) mexer na física
   (o lançador igualar o **momento angular** em vez do rpm, ou limitar a massa no modo Arcade): fora do escopo desta tarefa e da
   fidelidade.
2. **A firmeza vale na ponta de esfera?** (alavanca 2) A regra atual a exclui de propósito.
3. **Aceitar o "elástico"?** (alavanca 3)
4. **O triângulo** (ataque × stamina): com os status neutros o stamina vence (58–61%), com os de hoje o ataque vence (64–74%): o sentido do
   triângulo (brief × spec v2) continua sem decisão, e a conta de status é o que o desfaz ou o inverte.

## 7. Ressalvas

- **Colinearidade:** não separo massa de I3 (§4).
- **Amostra:** 14 beys, 46 pares, 6 sementes (±3,4 pares nos 100–0; cada célula da matriz tipo × tipo tem 30–42 duelos).
- **Orçamento de CPU:** ~85 min contra ~70. Gasto: `todos` 14,3 + semSPD 11,9 + m2 `todos` 14,5 + linha-base de hoje refeita no HEAD 13,2 +
  m2 de hoje 14,1 + handicap 12,7 + giro-canais 0,9 + rastros e testes ~3. A linha-base refeita foi necessária: entre `c93b653` e o HEAD
  mudaram `src/sim` e `src/content` (soleira etc.); deu idêntica, mas só se sabe medindo.
- **Chave `arcade.status.semSpd`** (diagnóstico): lida em `atributos-status.ts`, não declarada em `data/tuning`; desligada, nada muda.
- **Replays e hash:** com `handicapMassa` = 0 a regra não entra no objeto nem no hash (marcador −10 só ligado; teste novo).

## 8. Como reproduzir

```
npm ci
D=docs/medidas/balanceamento-diag
node src/tools/diag/arcade-status/medir.ts --modelo 0 --sementes 6 --saida $D/m0-hoje                         # a linha-base
node src/tools/diag/arcade-status/medir.ts --modelo 0 --neutro todos --sementes 6 --saida $D/m0-todos          # §2: ATK = DEF = STA = 1
node src/tools/diag/arcade-status/medir.ts --modelo 2 --tuning arcade.status.semSpd=1 --sementes 6 --saida $D/m2-semspd   # §3: λ = 0
node src/tools/diag/arcade-status/medir.ts --modelo 2 --sementes 6 --saida $D/m2-hoje
node src/tools/diag/arcade-status/medir.ts --modelo 2 --neutro todos --sementes 6 --saida $D/m2-todos
node src/tools/diag/arcade-status/medir.ts --modelo 0 --tuning arcade.status.handicapMassa=4 --sementes 6 --saida $D/m0-handicap4   # §5
D2=docs/medidas/arcade-status
node src/tools/diag/arcade-status/comparar.ts hoje-c93b653=$D2/m0a.json+$D2/m0b.json+$D2/m0c.json hoje-HEAD=$D/m0-hoje.json m0-todos=$D/m0-todos.json m2-HEAD=$D/m2-hoje.json m2-semSPD=$D/m2-semspd.json m2-todos=$D/m2-todos.json m0-handicap4=$D/m0-handicap4.json
node src/tools/diag/balanceamento/fisica.ts                                    # §4: a física e os atributos
npm run diag:giro-canais -- --beys blitz-striker-100rsf,phantom-orion-b-d,hades-kerbecs-bd145ds,grand-cetus-wd145rs,flame-libra-t125es,dark-wolf-df145fs --sementes 4 --segundos 15
node src/tools/diag/balanceamento/rastro.ts grand-cetus-wd145rs blitz-striker-100rsf 7919 todos arcade.status.handicapMassa=0
npx vitest run tests/sim/arcade-handicap.test.ts   # o toggle; npx tsc --noEmit -p .
```

Toggle: `arcade.status.handicapMassa` (β em [0, 4]) em `data/tuning/arcade.ts`; padrão 0.
