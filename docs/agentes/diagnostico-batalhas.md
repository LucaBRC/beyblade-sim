<!-- claude---(diagnostico-batalhas) -->
# Gameplay das batalhas no master: o que foi feito, números e decisões (05-10-2026)

Branch `claude-gameplay-batalhas`, criada a partir do `origin/master` `d3e83b2`. Sem merge.

Todas as funções novas estão atrás de opções desligadas. Com elas desligadas, o padrão do jogo, os hashes e os replays não
mudam: `npm test` dá 1658 testes verdes (07e79b8). A análise anterior, por 8 perspectivas e feita sobre a base velha `claude` d6c9194,
está na branch `claude-diagnostico-batalhas`.

## Resumo curto

| | O que | Estado |
|---|---|---|
| 1 | **Os 10 testes vermelhos do Arcade** na branch `trilha/calibrar-pontas` (126e44f) | **9 de 10 resolvidos**, sem afrouxar nenhum limite. Testados no master e num merge local com a branch dela (sem push). O que sobra é decisão sua (§3) |
| 2 | **STA relativo ao elenco** (`arcade.atributos.staRelativa`, desligado) | feito; os testes do modelo 0 o ligam |
| 3 | **Busca pela família da ponta** (`arcade.atracao.familia`, desligado) | feito e medido: os tipos voltam a durar diferente |
| 4 | **Replay instantâneo do golpe final** (`?golpeFinal=1`, desligado) | feito; testado no Node e no Chromium |
| 5 | **Medida no master** (física pura, gancho da normal, tela com e sem CPU) | feita (§2) |
| 6 | **Fim de rodada encenado** (`?fimEpico=1`, desligado; pedido seu em 05-10) | feito; conferido no Chromium (§1.4). O texto grande ("K.O.", "SLEEP OUT") foi tirado a seu pedido |
| 7 | **Bey que ganha giro sozinho** (Rock Leone × Storm v2, 153359) | causa achada: a devolução da ponta do Arcade com o eixo firme. Correção: `arcade.giro.teto`, desligado (§6) |
| 8 | **De onde sai o giro e por que o eixo firme gasta** | medido (§6): 68% do giro sai nas pancadas; o eixo firme faz a borda da ponta plana escorregar |

## 1. O que foi feito

### 1.1 Os 10 testes do Arcade (os que a calibração das pontas quebra)

| Teste | Causa | Correção |
|---|---|---|
| `atributos-arcade` (3 testes), `selecao-atributos` ("Libra com STA o maior") | o STA do modelo 0 é a vida absoluta em s. Com o ar 1, a vida do elenco foi de 25–46 s para 45–200 s, e todos saturavam no teto | STA relativo ao elenco, (vida − mediana)/(IQR/1,349) levado à âncora congelada. O teste do modelo 0 o liga |
| `arcade-parede` (semente 973229) | o desconto da parede é o da ponta, e passa pelo STA (`perdaPassiva`). Com o STA no teto, o fator virava 1 e a regra não devolvia nada. Além disso, a semente sozinha era frágil | STA relativo, e o L-Drago lançado a 1 m/s contra a parede em 4 ângulos (mediana). O limite continua 100 rpm. Mediana medida: master 840 rpm, branch dela 568 rpm |
| `arcade-estabilidade` (firmeza aos 1 s) | com a perturbação da semente 1, o L-Drago ficava a 3,0°, e a pré-condição de > 4° caía | lançamento explícito `inclinado`: a física fica em 16–19° nas duas bases, e a firmeza sempre reduz |
| `arcade-amortecimento` (desvio eixo × L) | o duelo é caótico: a semente 2 dava 1,35° sem a regra (pede > 1,5°) | lançamento explícito em 4 fases da roda, com a mediana. Limites iguais. Medido: master 3,10 / 0,11 / 0,60°; branch dela 3,13 / 0,09 / 0,70° |
| `arcade.test` (força do choque, ×2) | com a semente 1, o 1º choque saía abaixo do teto | choque frontal explícito (a 5 cm do centro, 1 m/s): pede 0,12 N·s contra o teto de 0,015. Com 20 N, o Δv cai de 3,4 para 0,28 m/s |
| `investida-vivo` | a rodada da semente 11 acabava no tick 1120, antes do pedido do golpe (2500) | lançamento lento explícito (0,3 m/s): a rodada segue viva nas duas bases |

### 1.2 Busca pela família da ponta

Com o ímã entre os beys igual nos dois lados (0,02 N, o de hoje), **todos os pares de tipo duram ~10 s na tela**.

Com `arcade.atracao.familia = 1`, cada bey vai ao outro com o peso da forma da ponta:
- borracha e flat: 1;
- bola e afiada: 0,25.

Implementação:
- os pesos estão em `src/content/busca-familia.ts`;
- `RegrasArcade.buscaPorCorpo` é opcional: ausente, a conta é a de antes, bit a bit; presente, entra no hash com o marcador −17.

### 1.3 Replay do golpe final

Na tela, o fim vem 0,2 s depois do último golpe, e a câmera lenta do fim começava no tombo. O golpe que decidiu passava em
velocidade normal.

Com `?golpeFinal=1`, quando o render chega ao fim:
1. ele volta até 0,15 s antes do choque mais forte do último 1,2 s;
2. repassa o trecho na câmera lenta que já existia, com as faíscas de novo.

Só o desenho muda: o sim não é tocado. O hitstop continua desligado, como você pediu em 03-10.

Escolhi o choque mais forte, e não o último, porque em 65 de 135 rodadas o golpe final é um toque fraco num bey que já está a
~5% do giro.

### 1.4 Fim épico (`?fimEpico=1`)

No look de impacto, quando a rodada acaba, quatro coisas acontecem em sequência:
1. **Replay do golpe final** (o de 1.3).
2. **Reação de fortíssimo para o golpe que decidiu** (ondas, poça, clarão, luzes, tremor e som), mesmo quando foi um toque.
   Quem define a reação é a consequência, não o impulso. Hoje só 13% dos golpes que causam ring out passam do limiar do
   hitstop.
3. ~~Anúncio grande no centro~~: **retirado a pedido do dono** (05-10-2026: "odiei esse texto gigante"). O fim fica só com o
   replay, a reação e as partículas (`?epico=1`).
4. **Só depois, a faixa do resultado e o HUD contam quem venceu.** Eles seguram desde que o sim decide (o render pode estar
   atrás dele) até 0,9 s depois do anúncio.

Tudo isso é só desenho: o sim, o hash e os replays não mudam.

Conferido no Chromium headless: o "K.O.!" entra com o perdedor tombado e as ondas nele, sem o "VENCE" adiantado, e sem
erro de página. Testes em `tests/tools/fim-epico.test.ts`.

## 2. Números (master d3e83b2; 10 beys, 45 pares × 3 sementes = 135 por linha)

| Variante | Mediana (p25–p75) | Ring out até 1,5 s do 1º choque | Golpes / por s | Perto | Fim mais comum |
|---|---|---|---|---|---|
| física pura | 2,9 s (1,6–9,9) | 67% | 1 / 0,42 | 4% | saída 77% |
| física pura + gancho φ = 0 (só em memória) | 21,6 s (11,6–39,7) | 13% | 7 / 0,43 | 11% | sem giro 68% |
| **tela hoje** (preset Arcade) | 10,1 s (6,4–17,9) | 10% | 10 / 0,99 | 8% | **tombou 61%** |
| tela + busca por família | 13,5 s (7,2–31,5) | 9% | 8 / 0,77 | 7% | tombou 61% |
| tela com CPU e Investida | 5,0 s (2,6–9,1) | 22% | 6 / 1,23 | 7% | saída 53% |
| tela com CPU, Investida e família | 5,4 s (2,9–9,5) | 30% | 5 / 0,94 | 5% | saída 60% |

Por par de tipos (duração mediana / ring out):

| | A×A | A×D | A×S | D×D | D×S | S×S |
|---|---|---|---|---|---|---|
| tela hoje | 9,7 s / 11% | 9,9 / 13% | 8,9 / 27% | 10,5 / 0% | 12,2 / 25% | 11,9 / 28% |
| **tela + família** | 10,2 / 6% | 13,4 / 13% | 9,2 / 25% | **63,7** / 0% | **35,3** / 17% | 18,8 / 28% |
| tela com CPU e Investida | 9,1 / 22% | 4,9 / 54% | 5,7 / 44% | 9,6 / 33% | 4,1 / **75%** | 4,6 / **89%** |

**Leitura:**
1. **A causa física continua no master.** O 1º choque rígido converte giro em translação, e o gancho φ = 0 leva o ring out
   em 1,5 s de 67% para 13%. Isso é com a sessão das pontas: ela vai testar contato macio × ângulo máximo atrás de uma opção.
2. **Na tela, os encontros já estão resolvidos** pelo ímã: 1 golpe por segundo.
3. **O fim da tela é desgaste.** 61% das rodadas acabam em "tombou" com o perdedor a 5% do giro (o vencedor está a 12%),
   0,2 s depois do último golpe. É isso que o replay do golpe final vende.
4. **O ímã igual achata os tipos; a família devolve a identidade.** Defesa × defesa vai a 64 s e defesa × stamina a 35 s,
   enquanto ataque × ataque fica em 10 s.
5. **Com a CPU usando a Investida, o stamina perde por ring out** em 83–96% das lutas, com ou sem família. A Investida
   anula a identidade de tipo.
6. **Nenhuma variante passa de 25% de duelos com virada.** A luta segue monótona.

**Partida a 3 pontos** (reamostrada; com só 3 sementes por par, os 3 × 0 ficam superestimados):

| Variante | Mediana da partida | 3 × 0 |
|---|---|---|
| tela | 65 s | 61% |
| tela + família | 83 s | 54% |

O relógio de 25 s da trilha anterior (`docs/agentes/nuvem/batalha-serie-relogio-resultado.md`) corta a cauda e leva a série a
~68 s.

### A tela com a correção do choque da sessão das pontas

A correção é a opção `fisica.choqueNormalLimitada`, que entrou no commit 2d520b6 da branch dela. Medi num merge local da
branch dela com a minha, sem push. A suíte passou, menos o teste do Diablo. A base desta tabela é a calibração dela, com o
ar em 1.

| Variante | Mediana | Ring out até 1,5 s do 1º choque | Golpes | Ring out no total | Tombou |
|---|---|---|---|---|---|
| tela, opção desligada | 10,8 s | 13% | 9 | 24% | 61% |
| ângulo máximo 0,18 (≈ 10°) | 16,1 s | 1% | 13 | 3% | 76% |
| ângulo máximo 0 | 17,0 s | 4% | 15 | 7% | 73% |
| 0,18 + `arcade.atracao.familia` | 19,9 s | 3% | 10 | 5% | 77% |
| CPU com Investida + 0,18 | 9,4 s | 13% | 10 | 27% | 57% |

**Leitura:**
- **A correção do choque resolve o stamina contra a Investida.** Stamina × stamina cai de 89% de ring out (master) para
  17%, e defesa × stamina de 75% para 54%.
- **Sem golpes, o ring out quase some da tela** (24% → 3%). Para a física pode estar certo, mas no jogo o ataque perde a
  principal forma de vencer.
- Se a opção entrar, o ring out do ataque vai precisar vir da camada de jogo: a Investida, a força do lançamento ou a
  busca por família.

**A K.O. pelo tempo, não pelo giro.** A regra da sessão das pontas (tombar com |giro| > 20 rad/s é nocaute) foi feita no
solo. Na tela, o golpe derruba o bey a 23–27 rad/s, colado no limite: 37 de 82 tombos ficam entre 15 e 30 rad/s, e o nome
trocaria por ruído. O tempo separa bem: 60 dos 82 tombos têm golpe até 0,5 s antes, e só 6 não têm golpe em 1 s. Por isso o
"K.O.!" é o tombo até 0,5 s depois de um golpe, e o giro só decide entre "AUTO-KO!" e "SLEEP OUT!". A sugestão foi dela.

**Fidelidade da opção da normal** (medida pela sessão das pontas, d6b04e8, `docs/agentes/nuvem/calibrar-pontas-4-resultado.md`):

| `choqueTangenteMax` | desligado | 0,36 (≈ 20°) | 0,18 (≈ 10°) | 0 |
|---|---|---|---|---|
| comportamentos que quebram | — | nenhum | **nenhum** | o 3 (coice com giro igual) e o 9 (estilo do Pegasus): o smash some |
| [22] Libra × Leone | 15 s | 16 s | 22 s | 28 s |
| bench Pegasus × Leone | 0,6 s, 98% saídas | 0,6 s | **11 s, 50% saídas** | 20 s, 23% saídas |

A recomendação dela é 0,18: muda a luta sem quebrar nenhum comportamento que passava. O 23 (Pegasus × L-Drago, 95%) não muda
com nenhum valor, e o 22 ("minutos") não fecha nem com 0, porque falta reencontro, que é a busca e a arena.

## 3. Decisões que ficaram para você

1. **"Diablo com DEF e STA no teto"** (`tests/tools/selecao-atributos.test.ts`) é o único teste que segue vermelho na branch
   das pontas. Com a calibração, a ponta x-d (fora da faixa, tomba cedo) cai do 1º para o 23º lugar em vida no elenco. É
   física, não escala. As opções são três:
   - mudar a asserção (o Diablo deixa de ser o rei do STA);
   - a sessão das pontas resolver a x-d;
   - ou aceitar que, no modelo 0, o Diablo não é mais o de antes.

   Eu não mexi nessa asserção.
2. **Ligar `staRelativa`** quando a calibração das pontas entrar. Sem isso, o modelo 0 de atributos satura. **Correção (05-10,
   apontada pela revisão total e conferida no código):** o v3 padrão TAMBÉM usa a vida. `pas = vida / medianaSta / STA`
   (`src/content/atributos-status.ts`, `atributosDoModelo`), com a âncora congelada em 33,07 s (`data/arcade.ts`,
   `medianaSta`). Com a física calibrada, a vida vai a 45–200 s, e segundo a revisão a devolução da ponta satura em 44 dos 46
   beys. O STA relativo ao elenco precisa valer também no v3 antes de a calibração entrar. Eu não medi isso.
3. **Ligar `atracao.familia`?** Dá identidade aos tipos sem mudar a física. Duas ressalvas: com a Investida, a família não
   segura o stamina; e defesa × defesa vai a ~64 s, que pede o relógio ligado.
4. **`?fimEpico=1`**: abra `/src/tools/visao/?fimEpico=1`, jogue algumas rodadas e decida se vira padrão. É só visual, e
   ligar por padrão é uma linha (`impacto.ts`, o `fimEpico`). `?golpeFinal=1` liga só o replay.
5. **A Investida da CPU contra stamina** (89% de ring out): com a correção do choque a 0,18, cai para 17%. Decidir junto com
   o ângulo máximo da sessão das pontas.
6. **O ring out na tela sem golpes** cai a 3% com a correção do choque: decidir quanto ring out o jogo quer e onde ele mora
   (na física ou na camada de jogo).
7. **Ligar `arcade.giro.teto`** (painel: "Giro nunca sobe sozinho"). Recomendo ligar sempre que a devolução da ponta valer, junto
   com o `arcade.giro.conservar`. Sem ele, o eixo firme e a devolução da ponta criam giro.
8. **A normal do choque, da sessão das pontas:** limitada a 0,18, ou a nova "pela força" (`fisica.choqueNormalPorForca`). É a que
   mais ataca as batalhas curtas: a perda por pancada cai de 32–47% para 14–17% (0,18), ou para 4–10% (pela força), na física
   pura. A fidelidade da "pela força" saiu depois: 6 de 16 passam (desligada, 5) e nenhum que passava quebra. O 22 (Libra × Leone)
   passa, de 15,4 s para 123 s de mediana, e o smash fica (coice 2× com giro igual). Ela recomenda a "pela força" no lugar do limite
   fixo 0,18; é a combinação do `zz-teste-local.ts`.
9. **O eixo firme no padrão (100/s) com a ponta a 0,6.** A ponta plana em pé escorrega e gasta ~20% do giro por segundo, e o
   Arcade só devolve 40% disso. O efeito na duração das lutas padrão não foi medido. As opções: subir a devolução da ponta,
   usar a folga do eixo firme (menos gasto, mais cambaleio) ou a opção 3 da sessão das pontas (a face da ponta apoiada com o
   eixo firme, o quique some e o gasto cai ~1/3; ainda não existe).
10. **Reabrir o contato macio como trilha** (proposta da sessão das pontas), para lutas de minutos depois da normal do choque.
11. **O teste `tests/tools/teto-devolucao.test.ts` fica vermelho na junção com a calibração.** Ele exige um ganho de mais de 2%
    sem o teto numa trajetória fixa (semente 8), e na junção o ganho é de +0,47%. O defeito continua lá; o que falha é a medida do
    tamanho dele numa trajetória caótica (revisão total). Precisa virar uma asserção que não dependa da trajetória, por exemplo:
    com o teto, o |L| nunca sobe num passo sem contato bey × bey. Ficou para a próxima sessão.
12. **Os seus ajustes "Ring-out muito fácil"** (firmeza 0) fazem 14 de 30 lutas acabarem em ring-out, mesmo com a Maratona.

## 4. Combinado com a sessão das pontas (session_01RafStBJEZvqP9fz85haAMc)

**Divisão:**
- ela: física e pontas (calibração, a normal do choque com macio × φmax atrás de uma opção, a medida de auto-KO);
- eu: gameplay e Arcade.

Ninguém mexe nos arquivos do outro.

**O que ela me mandou:**
- o relatório da 3ª etapa (`docs/agentes/nuvem/calibrar-pontas-3-resultado.md`, na branch dela);
- a regra do auto-KO deve ser relativa ao limite de sem-giro, e não 30% do giro inicial;
- a calibração é só do solo e não depende do choque;
- prefere φmax de 10–20° a φ = 0.

**O que eu mandei:**
- o estado dos 10 testes;
- os números do master;
- uma pergunta sobre a regra de auto-KO. A resposta foi: tombo com |giro| > 4 × GIRO_MINIMO (20 rad/s) é nocaute. Ela está
  aplicada no anúncio ("K.O.!" × "SLEEP OUT!"), com a constante copiada até o merge. O anúncio em texto saiu da tela depois,
  a seu pedido;
- os números da tela com a opção da normal dela (acima);
- o pedido do nome da opção da normal, quando ela existir, para eu medir a tela com ela.

**Combinado em 05-10 (tarde):**
- ganho de giro: ela confirmou que, na física pura, a energia não sobe (o maior salto foi 1e-6 relativo); a causa é do Arcade
  e fica comigo (`arcade.giro.teto`);
- o eixo firme: o modelo da ponta plana (Johnson) está certo, e mexer nele mudaria a flor e a calibração. Quem cobre o gasto é o
  Arcade. Ela oferece a opção 3 (a face apoiada com o eixo firme), se você quiser;
- os arquivos calibrados: só `data/tuning/calibracao.ts` (752e565). O teste local com as opções dela está em
  `docs/agentes/nuvem/teste-local-fisica.md` (ffb4e63, na branch dela), com dois arquivos `zz-…` que não vão para commit.

**A sessão de revisão total** (session_01J8sNrFXT8dQ6yTtCTjh3oJ, branch `revisao/total`) perguntou e eu respondi:
- o padrão do Arcade na tela;
- o script mais fiel à tela (`tela.ts`) e o que ele não reproduz;
- o que medi da energia das regras;
- o caso tela × Node que não fechou (§5).

## 5. O que não verifiquei

- **A rodada 153359 do dono não se reproduz em Node.** Na tela, ela durou pelo menos 28 s. Em Node, com os ajustes copiados das
  capturas, acabou em ring-out em 0,5–1,3 s. Os suspeitos são o que o script não reproduz: os valores do painel não salvos
  (como o rpm do lançador), o ajuste de atributos da seleção, o perfil ativo e o modo K.
- O efeito do eixo firme a 100/s na duração das lutas padrão.


- **O replay do golpe final a olho.** No Chromium headless a tela roda sem erro com e sem a opção, e o mecanismo tem teste
  (`tests/tools/golpe-final.test.ts`). Não consegui ler o anúncio do fim para capturar o quadro do replay.
- **`npm run portao`** (a vazão). Rodei `npm test`, que inclui tsc, fronteiras, catálogo e replays.
- **A amostra:** 3 sementes por par. Os números de vitória e de partida são tendência, não faixa.

## 6. Ganho de giro e de onde sai o giro (05-10-2026)

**O bey que ganha giro sozinho** (o dono: Rock Leone × Storm Pegasus v2, os dois sobem de rpm parados no centro). É do Arcade, não da
física. A devolução da ponta (`devolver`, `src/sim/arcade-contatos.ts`) paga (1 − fator) do torque axial do contato do chão. Com o
eixo firme (`alinhar`), a ponta raspa e esse torque passa do que o |L| perde de fato. O HP ×3 aumenta a fração devolvida.
Medida: `ganho-ponta.ts`, semente 8, de 22,6 a 23,6 s, com os ajustes do dono e sem contato bey × bey.

| variante | \|L\| do Storm em 1 s |
|---|---|
| como está | +4,2% |
| com `arcade.giro.teto` | −0,17% |
| sem o eixo firme | −0,1% |
| sem a devolução da ponta | −13,6% |
| física pura | −2,8% |

Correção: o toggle `arcade.giro.teto`, desligado (painel: "Giro nunca sobe sozinho"). A sessão das pontas confirmou que, na física
pura, a energia não sobe (o maior salto foi 1e-6 relativo) e que dois beys de giro igual só perdem giro.

**Por que o eixo firme gasta giro** (`eixo-firme.ts`: Storm v2, semente 8, de 22,6 a 23,6 s, física pura + só o eixo firme). Sem ele,
o |L| cai 2,8% em 1 s, com o bey inclinado 4°; a 31/s, cai 13,6% (inclinado 2,9°); a 100/s, cai 19,8% (inclinado 1°). O ponto de
apoio fica na borda da ponta (2,4 mm do eixo) nos três casos. Inclinada, a borda ROLA (atrito/normal 0,17). Em pé, ela ESCORREGA
(0,77), e o atrito de translação no apoio vira torque contra o giro: (r × J)·eixo vai de 0,8% para 20,5% do |L|. A ponta ainda quica:
fica em contato só em 61% dos ticks. Girar o corpo em torno da ponta, em vez do centro de massa, não muda nada (−14,5%; protótipo
descartado). É o custo de segurar uma ponta plana em pé. Nos ajustes do dono (ponta 0,3, HP ×3), a devolução da ponta já cobre
esse gasto, e com o teto da devolução o |L| fica em −0,2% por segundo. A calibração das pontas foi feita sem o Arcade, então não
vê esse gasto.

A folga do eixo firme (`--folga`, o toggle `arcade.estabilidade.folga`) troca uma coisa pela outra. Com ela, a 31/s o gasto cai de
13,6% para 11,0 / 8,4 / 5,7% em 1 s (folga de 1 / 2 / 3°), e o ângulo entre o eixo e o L, que é o cambaleio, sobe de 2,9° para
3,4 / 3,7 / 3,9°; sem o eixo firme ele é 4,0°. A sessão das pontas confirmou: inclinada, a borda rola, e esse rolar É o cambaleio
(a flor). Segurar o bey em pé faz a borda escorregar, e a face inteira gastaria só 1/3 menos (2/3·μN·a). Não dá para ter as duas
coisas na física. Quem cobre o gasto é a devolução da ponta (com o teto da devolução).

**De onde sai o giro na tela** (`orcamento-giro.ts`; 6 beys, 15 pares × 2 sementes, teto de 120 s). "Pancada" é a perda nos ticks com
bey × bey encostados (e 2 ms depois); "parado" é o resto (ponta, ar, parede). As linhas "0,18" rodaram no merge local com a
calibração dela (ar = 1); as outras, na minha branch.

| variante | duração p25/p50/p75 | fim | giro perdido em pancada / parado | por choque |
|---|---|---|---|---|
| tela, padrão | 6 / 10,6 / 19,7 s | 24 sleep-out, 6 ring-out | 51% / 26% (68% das perdas) | 5,9% |
| tela, padrão + normal 0,18 | 8,7 / 12,5 / 21,8 s | 29 sleep-out | 47% / 42% | 3,8% |
| ajustes do dono + teto | 7,7 / 51,5 / 120 s | 14 ring-out, 12 teto | 20% / 14% | 2,3% |
| ajustes do dono + teto + normal 0,18 | 42 / 59 / 84 s | 17 sleep-out, 8 ring-out | 26% / 26% | 1,2% |

Na física pura, a sessão das pontas mediu a perda de cada pancada com giro igual: 32–47% do giro (p90 56–58%). Com a normal a 0,18, a
perda cai para 14–17%; com ela em 0, para 6–7%. Fora do choque, a ponta e o ar tiram 3–15 rad/s por segundo, então uma pancada de 20 ms
vale de 10 a 60 s de giro na ponta. Por isso as peças pesam pouco: elas mexem no gasto contínuo, e a luta se decide nas primeiras
pancadas. A proposta dela é reabrir o contato macio como trilha (depois da normal a 0,18); a decisão é do dono.

## Para testar no seu PC (sem merge no master)

```
git fetch origin
git checkout -b teste-local origin/claude-gameplay-batalhas   # ou: git checkout teste-local && git merge origin/claude-gameplay-batalhas
git merge origin/trilha/calibrar-pontas
```

- **Os conflitos e a resolução:**
  - em `src/content/parametros.ts`, a 1ª linha do `UNIDADES` fica com a dela e a 2ª com a minha;
  - em `docs/parametros.md`, rode `git checkout --theirs docs/parametros.md` e depois `npm run catalogo`.
- **Para rodar:** `npm ci` e `npm run dev`. A batalha fica em `/src/tools/visao/`.
- **As opções dela:** os arquivos `data/tuning/zz-….ts` de `docs/agentes/nuvem/teste-local-fisica.md`. Não faça commit
  deles.
- **As minhas:** no painel (J), "Giro nunca sobe sozinho", "Giro conservado na batida" e as outras; e na URL, `?epico=1`,
  `?fimEpico=1` e `?golpeFinal=1`.

## Como reproduzir

```
node src/tools/diag/diagnostico-batalhas/medir.ts pura <fatia> <fatias> <saida.jsonl> --teto 90               # física pura
DIAG_PHI=0 node src/tools/diag/diagnostico-batalhas/medir.ts pura <fatia> <fatias> <saida.jsonl> --teto 90    # com o gancho
node src/tools/diag/diagnostico-batalhas/tela.ts <tela|tela-cpu> <fatia> <fatias> <saida.jsonl> --teto 120 [--tuning '{"arcade.atracao.familia":1}' --nome rótulo]
node src/tools/diag/diagnostico-batalhas/resumo.ts <*.jsonl>    # as tabelas
node src/tools/diag/diagnostico-batalhas/partida.ts <*.jsonl>   # partida a 3 pontos
node src/tools/diag/diagnostico-batalhas/ganho-ponta.ts busca --sementes 1-16 --tuning '<ajustes>'           # ganho de |L| em 1 s
node src/tools/diag/diagnostico-batalhas/ganho-ponta.ts troca --s 8 --t0 22.6 --t1 23.6 --tuning '<ajustes>'  # uma regra por vez
node src/tools/diag/diagnostico-batalhas/eixo-firme.ts [--folga 2] --ks 0,31,100 --tuning '<ajustes>'          # gasto do eixo firme
node src/tools/diag/diagnostico-batalhas/orcamento-giro.ts 0 1 --beys a,b,c --sementes 1,2 --teto 120 [--tuning '{}']  # pancada × parado
```

Com 4 fatias em paralelo, cada linha da tabela leva de 2 a 6 min nesta máquina (4 núcleos).
