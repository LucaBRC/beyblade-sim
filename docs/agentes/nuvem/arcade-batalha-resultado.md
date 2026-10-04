<!-- claude---(arcade-batalha) -->
# Arcade: a batalha total, do lançamento ao resultado (design com números, 04-10-2026)

Tarefa `docs/agentes/nuvem/arcade-batalha.md`. Só ferramentas de medida (`src/tools/diag/arcade-batalha/`) e este documento:
**o padrão do jogo não mudou** (nenhum arquivo de `src/sim`, `src/game`, `src/content` ou `data/` foi tocado; hashes e replays iguais).

## Resumo

1. **A partida de hoje não existe como série**: a tela joga uma rodada e `R` recomeça. `somarRodada` (placar) não tem chamador fora dos testes.
2. **A rodada é bimodal e quase sem virada**: 24% acabam em < 3 s, 14% passam de 45 s (7% no teto de 75 s), a mediana é 8,5 s e a média
   17,6 s só existe por causa da cauda. O meio do duelo longo é frio (maior intervalo sem golpe, p50: 23,8 s) e a liderança da barra de
   giro **vira 0,03 vez por duelo**.
3. **O lançamento não decide nada** (±8% de giro sorteado; o vencedor tinha o maior giro em 46% dos duelos), mas **a força do lançador é a
   alavanca mais forte que achei**: giro ×0,7 → ring-out 35% → 8%; ×1,2 → 53%. Hoje ninguém controla isso (`forcaMin/forcaMax` sem consumidor).
4. **Golpes (Investida) ligados pioram a abertura**: CPU nos dois lados com a Investida, a rodada média cai de 17,8 s para 5,9 s e os fins
   < 3 s sobem de 30% para 53%. Com a barra de golpes começando vazia (`controles.barra.inicial = 0`) voltam a 30%.
5. **"BB-10 maior" é arriscado**: os estádios de acervo já ampliados (1,8–1,85×) quase não têm ring-out (4%), 46–50% das rodadas
   passam de 45 s e o 1º choque chega a p90 55–64 s. O `lab-padrao` (piso de 300 mm de raio) tem a distribuição mais saudável (5–31 s,
   33% ring-out). **Tamanho não é o problema; o perfil é.**
6. **Recomendação:** formato **F2 (relógio) agora**, **F4 (lançamento ativo)** em seguida, burst (F3) só como acabamento depois da aprovação
   do dono. Detalhes e porquês na seção 4.

## 1. Como medi (e o que pesa nos números)

Tudo pelo caminho da batalha ao vivo (`novaRodada` + `avancar`, preset Arcade de hoje, BB-10, modo padrão de cada bey, lados alternados,
sementes `s·7919`). ~22 min de CPU no total (4 núcleos). Dados brutos em `docs/medidas/arcade-batalha/*.json`.

| Medida | Comando | Amostra |
|---|---|---|
| base BB-10 | `node src/tools/diag/arcade-batalha/medir.ts docs/medidas/arcade-batalha/bb10.json 10 bb10` | 10 pares × 10 sementes = 100 duelos (7 min CPU) |
| outros estádios | `… medir.ts <saida> 6 estadio-ikpoo-modular,estadio-cardavid3234,lab-padrao` | 4 pares × 6 sementes por estádio = 72 |
| CPU com Investida | `… medir.ts <saida> 4 bb10 golpes` | 40 duelos, mesmas sementes 1–4 da base |
| barra de golpes vazia | `TUNING='{"controles.barra.inicial":0}' … medir.ts <saida> 4 bb10 golpes` | 40 |
| força do lançamento | `ESCALA_OMEGA=0.7` e `ESCALA_OMEGA=1.2` `… medir.ts <saida> 4 bb10` | 40 + 40 |
| tabelas | `resumo.ts <json> [estadio]`, `extra.ts`, `comparar.ts <base> <outra>`, `series.ts <confrontos.json> <json>`, `burst.ts <json> bb10 [limiar recupera]` | — |

**Cuidados.** (a) Os 10 pares são de referência e **enviesados para extremos** (70% dão o mesmo vencedor em todas as sementes; na tabela
de confrontos são 37% de 100–0), então "favorito vence" e "varrida" da amostra são otimistas; por isso as séries sem relógio usam os **255
pares** de `docs/medidas/confrontos-2026-10-04.json`. (b) Estádios de acervo e `lab-padrao`: 24 duelos cada, 4 pares: só ordem de grandeza.
(c) Golpes e lançamento: 40 duelos; diferenças pequenas (< ~15 pontos) são ruído. (d) "Golpe" = choques a menos de 0,15 s entre si (o sim
emite um `choque` por contato novo). (e) A barra é ω ÷ ω do começo (0,2 s), a mesma do spec. O sleep-out e o ring-out são os do `placar.ts`.
O "último golpe a 0,0 s do fim" do sleep-out não é confiável (contato prolongado pela atração) e não é usado.

## 2. Diagnóstico: o que existe

**Fluxo.** `criarContexto` (estádio, giro do lançador = `fisica.lancadorRpm`, 4000–5500 rpm) → `novaRodada`: cada lado lança no estilo
**`'normal'` fixo** (`lancamento()`; os estilos `sliding`, `inclinado` e `fraco` existem em `lancamentos.ts` mas a batalha nunca os usa) com
erro sorteado pela semente (±5 mm, ±3°, ±8% no giro e na velocidade, fase da roda inteira) → `avancar` a 2 kHz → `resultadoDaRodada`
(1ª eliminação por tick: `saiu` = ring-out, `parou` = sleep-out; empate no mesmo tick) → aviso "VENCE · R recomeça"; no BB-10 a mesa
pós-rodada deixa o vencedor girando. **Não há série**: `data/regras.ts` (1 ponto por ring-out, 1 por sleep-out, 3 para vencer) só é lido
pelo placar dos testes. **Não há burst** (o sim não modela; `Finalizacao` = `ring-out | sleep-out | empate`). **Golpes**: Investida
desligada por padrão (`controles.investida.ligado = 0`), Bloqueio e Desvio também; no jogo padrão o jogador não controla nada depois do lançamento.

**Rodada (BB-10, 100 duelos, `resumo.ts`).**

| Métrica | Valor |
|---|---|
| duração | média 17,6 · p10 1,1 · **p50 8,5** · p90 73,3 s (a tabela de 1566 duelos dá média 17,2 s) |
| histograma | < 3 s **24%** · 3–6 18% · 6–10 12% · 10–15 21% · 15–25 5% · 25–45 6% · ≥ 45 s **14%** |
| fins | ring-out 31% · sleep-out 62% · teto (75 s) 7% (tabela: 25% / 72% / 3%) |
| 1º choque | p10 0,4 · **p50 1,0** · p90 2,6 s; nunca bateram 5% |
| golpes por duelo | média 7,1, p50 6, p90 16 (4 por 10 s) |
| ring-out | **65% saem antes dos 3 s**; 71% saem < 2 s depois do 1º golpe; 97% < 1 s depois do último; o perdedor sai com **0,76** do giro (p50; p10 0,40) |
| sleep-out | duração p50 11,3 s · p90 54,5 s; 3% sem nenhum golpe |

**Meio e final (`extra.ts`).**

| Métrica | Valor |
|---|---|
| barra média (p50) aos 2 / 5 / 10 / 20 / 40 s | 0,90 / 0,75 / 0,56 / 0,53 / 0,34 (80 / 62 / 45 / 23 / 15 duelos ainda vivos) |
| duelos > 15 s (n 25) | maior intervalo sem golpe p50 **23,8 s**, p90 75 s; golpes por 10 s: 2,4 na 1ª metade, 0,9 na 2ª |
| liderança da barra (histerese 5 pts) | **0,03 viradas por duelo**; 3% dos duelos têm ≥ 1 |
| quem lidera aos 25% / 50% / 75% do tempo vence | 76% / 81% / 79%; virada de verdade (vencedor atrás por > 10 pts aos 50%) 3% |

**Lançamento.** Giro do começo p10/p50/p90 = 462 / 491 / 527 rad/s; a diferença entre os lados é p50 3,8% (p90 7,9%). Nos 3 pares em que o
resultado varia entre sementes (28 duelos), o vencedor tinha o maior giro em 13 (46%): **o erro sorteado não prevê o vencedor**.
Mas a **força** do lançador mexe na distribuição (mesmos 40 duelos, `comparar.ts`):

| Giro do lançador | duração média | < 3 s | ≥ 45 s | ring-out | sleep-out | mesmo vencedor da base |
|---|---|---|---|---|---|---|
| ×0,7 | 13,6 s | 13% | 13% | **8%** | 90% | 78% |
| ×1,0 (base) | 17,8 s | 30% | 15% | 35% | 55% | — |
| ×1,2 | 9,9 s | 33% | 5% | **53%** | 48% | 68% |

**Golpes e abertura (CPU nos dois lados, Investida ligada; 40 duelos, mesmas sementes).**

| Cenário | duração média | p50 | < 3 s | ≥ 45 s | ring-out | viradas/duelo |
|---|---|---|---|---|---|---|
| sem golpes (padrão) | 17,8 s | 7,4 | 30% | 15% | 35% | 0,07 |
| Investida, barra inicial 0,7 (tuning de hoje) | 5,9 s | 2,9 | **53%** | 3% | 55% | 0,00 |
| Investida, `barra.inicial` 0 | 8,2 s | 4,3 | 30% | 5% | 48% | 0,13 |

**Estádios (4 pares; `resumo.ts <json> <estadio>`).**

| Estádio | duração média | < 3 s | ≥ 45 s | ring-out | 1º choque p50 / p90 | golpes por 10 s |
|---|---|---|---|---|---|---|
| BB-10 (100 duelos) | 17,6 s | 24% | 14% | 31% | 1,0 / 2,6 s | 4,0 |
| ikpoo (esc. 1,85; Ø 571 mm) | 36,6 s | 0% | 46% | **4%** | 1,0 / **55,1 s** | 1,2 |
| cardavid (esc. 1,8; Ø 583 mm) | 37,3 s | 0% | 50% | **4%** | 0,8 / **64,0 s** | 1,3 |
| lab-padrao (piso 300 mm de raio) | 13,5 s | 4% | 0% | 33% | 2,2 / 4,0 s | 2,9 |

**Séries (conta exata sobre os 255 pares do Arcade, `series.ts`; pausa de 8 s entre rodadas).** A rodada: o lado mais forte vence ~84%
das rodadas decididas (tendência para cima: só 6 sementes por par).

| Regra | rodadas | série | quem vence mais rodadas vence a série | varrida (0 pts) |
|---|---|---|---|---|
| hoje: 3 pts, ring-out 1 / sleep-out 1 | 3,61 | ~95 s | 90% | 67% |
| melhor de 3 (2 pts), 1 / 1 | 2,32 | ~61 s | 88% | 78% |
| 3 pts, ring-out 2 / sleep-out 1 | 3,12 | ~84 s | 88% | 71% |
| 4 pts, ring-out 2 / sleep-out 1 | 4,08 | ~111 s | 88% | 66% |

**Burst (offline, sem física de encaixe; `burst.ts`).** Medidor por lado: golpe = Σ do impulso sem teto (`impulsoLivre`, N·s) × ATK do outro ÷ DEF
próprio; `M += golpe ÷ limiar`; `M −= recupera · dt`; `M ≥ 1` estoura. Pressão por golpe (os dois lados somados) p50 0,14, p90 0,42, máx 1,64.
Fração de duelos com burst (BB-10, 100 duelos): limiar 0,9 / recupera 0,1 → **14%**; 0,9 / 0,2 → 10%; 0,9 / 0 → 48%; 1,2 / 0,1 → 7%; 1,6 / 0,1
→ 2%; 0,6 / 0,1 → 36%. Com 0,9 / 0,1 os bursts caem onde esperado (Storm × Libra 6/10, Quetzalcoatl × Libra 7/10; duelos de stamina 0) em
**t p50 ≈ 2 s**, e **em 0% dos casos o estourado não era o perdedor natural**.

## 3. As 4 propostas (cada uma é um formato inteiro; as regras de cada uma incluem a anterior)

### F1: "Clássico WBO" (só placar)

- **Regras.** Partida = série ao vivo: melhor de 3 por pontos, 3 pts, ring-out 2 / sleep-out 1 (ou 2 pts, 1/1). Empate repete a rodada.
  Lançamento sorteado como hoje. Entre rodadas: placar, 8 s de pausa, `R` vira "próxima rodada".
- **Código.** `data/regras.ts` (3 linhas; mais `npm run catalogo` se o esquema listar); `src/tools/visao/` ganha um `serie-visao.ts` (≤ 200 linhas)
  que guarda o `Placar`, chama `somarRodada` na primeira `r.resultado` e troca o texto do `aviso-resultado.ts`. Sem toggle de física: é UI.
- **Números** (tabela de séries): 3 pts 2/1 → 3,12 rodadas, ~84 s; melhor de 3 1/1 → 2,32 rodadas, ~61 s; hoje (3 pts 1/1) ~95 s.
- **Riscos.** Não toca a rodada: as caudas (24% < 3 s, 14% ≥ 45 s) ficam. Ring-out valendo 2 premia o fim mais frustrante (o perdedor sai com
  0,76 do giro). A varrida chega a 67–78%: série curta amplifica o favorito (pares 100–0 viram 2–0 sempre).
- **Como medir.** `series.ts` (já pronto) + `diag:confrontos` para os pares; meta: série entre 60 e 90 s, varrida ≤ 70%.

### F2: "Relógio" (F1 + tempo máximo e decisão pelo giro)

- **Regras.** Rodada de no máximo **25 s** (`regras.tempoMaxS`). Sem fim natural até lá: vence quem tem a **maior barra de giro** (ω ÷ ω do começo)
  com folga ≥ 3 pontos; senão empate (repete). Pontos: decisão por tempo vale 1. Opcional (F2+, mexe no sim): a partir de 15 s a atração
  bey × bey cresce em rampa (`arcade.atracao.forca`) para quebrar o intervalo de 23,8 s sem golpe; fica atrás de toggle e é um teste à parte.
- **Código.** `src/game/placar.ts` (`Finalizacao` ganha `'tempo'`, `Regras.tempoMaxS`, `resultadoDaRodada` recebe os giros por parâmetro, plano:
  `game` só importa `core`, `sim/comandos.ts` e `sim/bey-spec.ts`, então os giros chegam como números), `src/tools/visao/batalha.ts` (`avancar` monta a
  foto dos giros no tick do relógio, como o `controlador` já faz com `fotoDoMundo`), `aviso-resultado.ts` (texto), `data/regras.ts` (`tempoMaxS`, 0 =
  desligado). O sim não muda: o relógio só **encerra a leitura da rodada**; hash e replays idênticos.
- **Números** (reamostragem dos 100 duelos, `series.ts` seção 2, amostra enviesada: compare só entre linhas): 3 pts + relógio 25 s → série ~68 s
  (hoje 97 s), **22% das rodadas decididas pelo relógio**; melhor de 3 + relógio 20 s → ~46 s (29% pelo relógio); + 30 s → ~46 s (20%).
  O favorito vence 91–94% (vs 96–98%): o relógio devolve alguma chance ao azarão.
- **Riscos.** A barra normalizada por bey privilegia stamina no desempate (quem perde giro mais devagar); pares de stamina viram "esperar o relógio" se
  não houver golpe no fim (por isso o F2+). Empate por barra < 3 pontos. Relógio curto demais corta o sleep-out natural dos duelos de 10–15 s (21%).
- **Como medir.** `series.ts` + `resumo.ts`: metas **≥ 45 s e teto = 0%**, duração p90 ≤ 30 s, maior intervalo sem golpe p90 ≤ 12 s, rodadas pelo
  relógio ≤ 25%.

### F3: "Burst Arena" (F2 + burst por medidor)

- **Regras.** Quatro fins: ring-out 2, **burst 2**, sleep-out 1, relógio 1. Medidor de pressão por lado (fórmula da seção 2), mostrado na HUD ao
  lado da barra de giro; quando enche, a rodada acaba na hora e o modelo "estoura" (VFX). Recuperação linear: apanhar menos esvazia.
  O burst **é a defesa que faltava na história do DEF**: Libra (DEF 0,78) leva burst; Leone (DEF 1,25) quase nunca.
- **Código.** `src/game/burst.ts` novo (≤ 200 linhas; ATK/DEF chegam como números em `Regras`, não como `AtributosArcade`, por causa da fronteira
  do `game`); `Finalizacao` ganha `'burst'`; `data/regras.ts` (`burstLigado: 0`, `burstLimiar`, `burstRecupera`); `batalha.ts` entrega os `choque` com
  `impulsoLivre`; `aviso-resultado.ts`; a coluna `burst` da tabela de confrontos já existe (sempre 0). O sim continua sem encaixe: o estourado
  só sai da rodada (o sim segue como na pós-rodada).
- **Números.** 14% dos duelos com 0,9 / 0,1; t p50 ≈ 2 s; 0% de troca de vencedor.
- **Riscos (honestos).** (1) **Não cria tensão**: acaba cedo as rodadas que já eram curtas (Storm × Libra 3,6 s → 1,2 s) e estoura o perdedor que
  já ia perder. (2) **Resposta muito íngreme ao limiar**: 14% → 7% → 2% entre 0,9 → 1,2 → 1,6 (recupera 0,1), calibrado na amostra enviesada. (3)
  Duplicaria a conta ATK/DEF que o sistema de status já usa duas vezes por batida (achado citado no brief `arcade-status`). (4) Em duelos de stamina
  (os longos) não dispara: precisaria de F2 para eles. **Vale como acabamento e fantasia de saga**, não como balanceador.
- **Como medir.** `burst.ts <json> bb10 <limiar> <recupera>` (offline); no jogo, `diag:confrontos` com a coluna `burst`; meta: 8–15% dos duelos, 0% nos
  pares de stamina, ≤ 5% de troca de vencedor.

### F4: "O lançamento é a jogada" (F2 + lançamento ativo + abertura protegida)

- **Regras.** Três decisões antes do apito, 5 s no total: **força** (barra de tempo; ω do lançamento = ω máx × fator, 0,7–1,2, com zona doce em
  1,0 e queda de precisão acima), **estilo** (`normal`, `sliding`, `inclinado`, `fraco`: já existem em `ESTILOS`) e **ângulo/posição** (±15° em
  torno da direção padrão). A CPU escolhe por dificuldade. Depois do apito: golpes só quando a barra enche, com **`controles.barra.inicial` = 0**
  (a 1ª Investida só aos ~3 s) para proteger a abertura. A barra de golpes é o que o jogador controla no meio; o lançamento, na abertura.
- **Código.** `data/arcade.ts` (`lancador.forcaMin/forcaMax` já existem e **não têm consumidor**: ligá-los), `lancamentos.ts` (`lancamento()` aceita
  fator e estilo do jogador; `perturbar` fica como o "erro de mira" que cresce acima da zona doce), `src/tools/visao/` (tela da barra e do
  ângulo; `novaRodada` recebe `LaunchParams` por lado), `data/tuning/controles.ts` (`barra.inicial`). Toggle `arcade.lancador.ativo = 0`.
- **Números.** A alavanca existe: giro ×0,7 → ring-out 8%, ×1,2 → 53% (seção 2); o vencedor muda em 22–32% dos duelos entre ×0,7/×1,2 e a base
  (n 40). Hoje o erro sorteado (±8%) prevê 46%, ou seja, nada. `barra.inicial = 0` recupera os fins < 3 s de 53% para 30% com a CPU na Investida.
- **Riscos.** O lançador forte (×1,2) empurra para o ring-out cedo (53%): a zona doce deve estar no meio. Estilos como `sliding` aumentam o ring-out
  por construção (medir). A janela de 3 s sem golpes pode parecer vazia no jogo de verdade (CPU headless não prova o "sentir").
  Jogador e CPU com o mesmo ω mantêm a rodada justa; diferença de ω é a escolha do jogador (a série compensa se a CPU escolher bem).
- **Como medir.** `ESCALA_OMEGA=<f> medir.ts` (já pronto) e, depois do protótipo, `comparar.ts`; metas: ring-out entre 20% e 40% **em qualquer fator
  da zona doce**, fins < 3 s ≤ 10%, vencedor muda em ≥ 20% dos duelos entre fatores (o jogador sente o peso da decisão).

## 4. Comparação e recomendação

| | F1 Clássico | F2 Relógio | F3 Burst | F4 Lançamento ativo |
|---|---|---|---|---|
| série (série curta, 255 pares / amostra) | 61–84 s | ~46–68 s | = F2 (não medida) | = F2 |
| cauda ≥ 45 s / teto | fica | **some** (por regra) | some | some |
| fins < 3 s | fica (24%) | fica | **piora** (burst a ~2 s) | **cai** (alvo ≤ 10%) |
| virada | não | **sim** (relógio devolve 3–7 pts ao azarão) | não | em parte (golpes na 2ª metade) |
| o que o jogador controla | nada | nada | nada | **abertura e meio** |
| mexe no sim / hash | não | não (+atração: toggle) | não | não |
| custo de código | pequeno (UI) | médio (game + visão) | médio (game) | **grande** (UI + dados) |
| risco principal | série amplifica favorito | stamina vence o desempate | íngreme, encurta rodadas | zona doce mal calibrada |

**Recomendo:** F2 agora (resolve as duas caudas sem tocar a física; é o menor passo com efeito mensurável), depois F4 em fatias (1º `barra.inicial = 0`
e o consumidor de `forcaMin/forcaMax` com a CPU; só então a tela do lançamento), com **F1 como pano de fundo** (a série ao vivo é pré-requisito de
tudo: sem ela nada do resto aparece). F3 só depois da aprovação do dono e como acabamento (VFX + 2 pts), nunca como ajuste de equilíbrio.
**Não** aumentar o BB-10 por fator: se o estádio crescer, mover o perfil (inclinação central e bolsos, como o `lab-padrao` já mostra) e rodar
`resumo.ts <json> <estadio>`; metas por estádio: ring-out 20–40%, 1º choque p90 ≤ 5 s, ≥ 45 s ≤ 5%.

## 5. Respostas às 8 perguntas

1. **Duração e ritmo.** Alvo: rodada p50 de 12–18 s (hoje 8,5), nada < 3 s (hoje 24%) e nada ≥ 25 s (hoje 20%); série de 45–85 s, melhor de 3.
2. **Curva de tensão.** Abertura boa (1º choque p50 1,0 s, p90 2,6 s) mas curta demais quando acaba em ring-out (65% antes dos 3 s); o meio é frio
   (0,9 golpe/10 s na 2ª metade dos duelos longos, 23,8 s sem golpe); o final é decidido cedo (quem lidera aos 25% vence 76%). Alvo: abertura 3 s sem
   golpes de barra, meio com contato a cada ≤ 10 s, final com relógio.
3. **Fins.** Sleep-out 62–72% é demais para a emoção (e o tempo morto é nele); ring-out cedo frustra (o perdedor sai com 0,76 do giro). Meta
   20–40% ring-out, o resto sleep-out/relógio; força do lançador e golpes são os dois botões que movem isso (seção 2).
4. **Lançamento como mini-jogo.** Sim, é a alavanca mais barata: ligar `forcaMin/forcaMax`, estilos e ângulo (F4). Hoje decide 46% (= nada).
5. **Burst.** Vale como acabamento (F3), sem física de encaixe: medidor de pressão ATK/DEF sobre o `impulsoLivre`; calibração íngreme e não cria
   tensão. Decisão do dono.
6. **Variedade entre estádios.** BB-10 e `lab-padrao` funcionam; os de acervo ampliados (1,8–1,85×) matam o ring-out e o 1º choque. Variedade deve vir
   do perfil, não do tamanho.
7. **Virada.** Hoje 0,03 viradas/duelo; F2 (relógio) e golpes com `barra.inicial` 0 (0,13 viradas/duelo, n 40) são os caminhos medidos. A
   conta aberta: um mecanismo de virada (`Bloqueio`, `Desvio`) só existe quando ligar os golpes.
8. **O que o jogador controla.** Depois do lançamento, nada no padrão (golpes desligados). F4 devolve a abertura (força, estilo, ângulo) e o meio
   (barra de golpes) com a abertura protegida.

## 6. Arquivos entregues

`src/tools/diag/arcade-batalha/{duelo,trabalhador,medir,resumo,extra,comparar,series,burst}.ts` (cada um ≤ 200 linhas); dados em
`docs/medidas/arcade-batalha/`: `bb10.json`, `outros-estadios.json`, `bb10-golpes.json`, `bb10-golpes-barra0.json`, `bb10-omega07.json`, `bb10-omega12.json`.
