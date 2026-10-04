<!-- claude---(batalha-serie-relogio) -->
# Série ao vivo (F1) e relógio de rodada (F2): resultado (04-10-2026)

Branch `trilha/batalha-serie-relogio` (a partir de `5c63c7b`). Tudo atrás de toggles **desligados**; com eles desligados o sim, o hash e os replays
não mudam (nenhum arquivo de `src/sim` foi tocado; `tests/replays` verdes no portão).

## O que foi feito

| Peça | Onde | Notas |
|---|---|---|
| Relógio e desempate (puro) | `src/game/relogio.ts` | barra = \|ω\| ÷ \|ω aos 0,2 s\|; folga ≥ 0,03 vence (1 ponto), senão empate (a rodada se repete) |
| Série (puro) | `src/game/serie.ts` | conta cada rodada uma vez, fecha em `pontosParaVencer`, revanche zera; par/estádio/preset novo recomeça |
| Ligação com a tela | `src/tools/visao/serie-visao.ts`, `interface-batalha.ts`, `aviso-resultado.ts`, `hud/hud-tela.ts`, `main.ts` | pips do HUD (já existiam, vinham com `placar: null`), aviso com placar, "R próxima rodada" / "R revanche" |
| Relógio na rodada | `batalha.ts` (`avancar`) | só encerra a leitura da rodada; `Rodada.relogio` ausente = como antes (replay e testes não têm) |
| Toggles | `data/arcade.ts` grupo `partida`, tuning em 0, `src/content/partida-ligada.ts`, 2 linhas em `em-teste.ts` | `arcade.partida.serie` (0/1), `arcade.partida.relogioS` (s; 0 = sem), `arcade.partida.folgaGiro` (0,03). O canal os leva ao F1 em todo preset. `?serie=1` na URL também liga a série |
| `Finalizacao` ganha `'tempo'` | `placar.ts` + 1 linha em `bench.ts`, `diag/confrontos/{duelo,trabalhador}.ts`, `diag/arcade-status/trabalhador.ts` | o tipo exigiu; sem `tempo` o resto não muda |
| Medida | `src/tools/diag/arcade-batalha/serie-relogio.ts`, `npm run diag:arcade-batalha` | antes × depois no caminho real |

Pontos por fim: os de `data/regras.ts` (ring-out 1, sleep-out 1, 3 para vencer; **não mudei o padrão**) e 1 para o relógio. `parametros.ts` continua em
199 linhas (unidades e a chamada entraram em linhas que já existiam); `docs/parametros.md` regenerado (`npm run catalogo`): conflito nele é esperado.

## Números

Medida pelo caminho real (`novaRodada` + `avancar`, BB-10, 10 pares × 10 sementes = 100 duelos, mesmos do diagnóstico anterior), `TUNING` ligando o
relógio. Comandos: `npm run medir -- diag:arcade-batalha <saida.json> 10 bb10` (antes) e o mesmo com `TUNING='{"arcade.partida.relogioS":25}'`
(depois; 20 e 30 idem); tabela: `node src/tools/diag/arcade-batalha/serie-relogio.ts <antes> <depois>…`. Dados em `docs/medidas/batalha-serie-relogio/`.
Carimbos: antes `5c63c7b*` (o `*` é só o `package.json`, que ganhou o script `diag:arcade-batalha`; o código medido é o do master); depois `70e6983`
(25 s) e `70e6983*` (20 s e 30 s; o `*` é só LEIA-ME e a ferramenta de leitura). CPU total ~5 min (4 núcleos), bem abaixo do teto.
O "antes" reproduz o diagnóstico anterior (média 17,6 s, p50 8,5, cauda ≥ 45 s 14%, teto 7%, < 3 s 24%, série ~97 s).

| | sem relógio | 20 s | **25 s** | 30 s |
|---|---|---|---|---|
| rodada: média / p90 / máx (s) | 17,6 / 73,3 / 75 | 9,7 / 20 / 20 | **10,8 / 25 / 25** | 11,7 / 30 / 30 |
| cauda ≥ 45 s · teto (75 s) | 14% · 7% | **0% · 0%** | **0% · 0%** | **0% · 0%** |
| rodadas decididas pelo relógio | 0% | 23% | **20%** | 18% |
| empates / sem vencedor | 7% | 6% | 4% | 5% |
| viradas (vencedor atrás > 5 pts aos 50%) | 6% | 3% | 3% | 4% |
| fins < 3 s (o relógio não mexe) | 24% | 24% | 24% | 24% |
| série 3 pts, 1/1 (hoje): rodadas · duração | 3,48 · ~97 s | 3,83 · ~72 s | **3,52 · ~68 s** | 3,50 · ~72 s |
| mesma série: favorito vence · varrida | 98% · 86% | 93% · 72% | **94% · 74%** | 95% · 79% |
| melhor de 3 (2 pts): duração | ~63 s | ~46 s | **~44 s** | ~46 s |
| 3 pts, ring-out 2 / sleep-out 1: duração | ~80 s | ~59 s | **~57 s** | ~60 s |

Leitura: o relógio corta as duas caudas (≥ 45 s e teto vão a 0%) e a série de hoje cai de ~97 s para ~68 s (25 s) — igual ao previsto na reamostragem do
documento (~68 s, 22% pelo relógio), agora pelo código real. O favorito perde 4 pontos de vitória na série (98% → 94%). **Não resolve:** fins < 3 s
(24%), nem a varrida alta (74%; a amostra é de pares enviesados para extremos, então é otimista). "Viradas" são poucas (3–6%) porque o vencedor quase sempre
já lidera aos 50%; o relógio sozinho não cria virada, só devolve algum ponto ao azarão.

## O que o dono deve conferir na tela (não pude ver)

1. **Série:** ligar "Série ao vivo" no Em teste (tecla J) ou abrir com `?serie=1`. Os losangos do HUD (3) devem preencher depois do aviso de vitória (não
   durante a encenação do Metal); "RODADA n" sobe; **R** = próxima rodada; no fim "… VENCE A SÉRIE" e **R** = revanche (série zerada, mesmo par). Trocar
   par, estádio ou preset (B) recomeça a série. **R no meio da rodada** anula a rodada sem pontuar.
2. **Relógio:** ligar "Relógio da rodada (25 s)". A rodada acaba no tick do relógio com a faixa "TEMPO: … guardou mais giro" (ou "EMPATE … a rodada se repete"),
   mas **os beys continuam se mexendo**, porque o sim não muda: a mesa pós-rodada só entra em eliminação. Se isso parecer estranho, a saída é um congelamento
   visual no tick do relógio (mexe na tela, não no sim).
3. **O relógio é em segundos de sim**, e `arcade.jogo.velocidade` = 1,25: 25 s de sim = 20 s de parede. O HUD continua mostrando o tempo decorrido (mm:ss),
   não uma contagem regressiva.
4. O texto longo do aviso ("… · placar 1 × 0 (3 vencem) · o vencedor segue girando · R próxima rodada") cabe na faixa?
5. Os pips usam `pontosParaVencer` de `data/regras.ts` (3); com ring-out valendo 2 eles enchem mais depressa.

## Perguntas ao dono (implementei atrás de toggle e deixei as opções lado a lado)

1. **Pontos por fim.** Hoje 1/1/3. Opções medidas acima (25 s): ring-out 2 / sleep-out 1 (~57 s); melhor de 3 com 2 pts (~44 s). Ring-out valendo 2 premia o
   fim mais frustrante (o perdedor sai com 0,76 do giro). Não mudei `data/regras.ts`.
2. **Tempo do relógio:** 20, 25 ou 30 s? (25 s: 20% das rodadas pelo relógio, série ~68 s; 20 s corta mais duelos de 10–15 s que acabariam sozinhos.)
3. **Pausa entre rodadas:** manual (R) como está, ou automática (as medidas assumem 8 s)? Não implementei a automática.
4. **Folga do desempate (3 pontos da barra)** e **vitória pelo relógio = 1 ponto** são os do documento; ficam nos dados (`arcade.partida.folgaGiro`) e em `relogio.ts`.
5. **F2+ (atração bey × bey em rampa a partir de 15 s)** não foi feito: mexe no sim e é um teste à parte.

## Testes e portão

- Novos: `tests/game/serie-relogio.test.ts` (11: desempate, folga 0,50×0,48 empata / 0,50×0,46 vence, placar uma vez só, numeração, R no meio, fim e revanche, par novo) e
  `tests/tools/serie-relogio-tela.test.ts` (8: toggles desligados e no catálogo/Em teste, relógio na rodada real no tick certo, **o sim anda igual com e sem
  relógio**, série na tela, aviso, janela J em Física pura e Realista).
- `npx tsc --noEmit -p .` limpo. `npm run portao` (uma vez, em `70e6983*`): vitest 1497 verdes, replays e fronteiras verdes, vazão 12 567 ticks/s. Dois itens vermelhos:
  (a) um erro de tipo no meu teste (`Corpo.pos`), corrigido depois; (b) `tests/tools/electron.test.ts` ("resolve a janela arcade…") falha neste Linux porque espera
  caminho `D:/…` do Windows: não é desta trilha. Não rodei o portão inteiro de novo depois da correção (só os testes novos e o `tsc`).
- Ambiente: `npm ci` aborta no `postinstall` do Electron (sem rede); usei `npm ci --ignore-scripts`.

## Arquivos

Novos: `src/game/{relogio,serie}.ts`, `src/content/partida-ligada.ts`, `src/tools/visao/serie-visao.ts`, `src/tools/diag/arcade-batalha/serie-relogio.ts`,
2 testes, `docs/medidas/batalha-serie-relogio/*`. Mexidos (marcados `claude---(batalha-serie-relogio)`): `data/arcade.ts`, `data/tuning/arcade.ts`,
`src/content/{arcade,compilar-arcade,parametros}.ts`, `src/game/placar.ts`, `src/tools/visao/{batalha,aviso-resultado,interface-batalha,main,canal-arcade}.ts`,
`hud/hud-tela.ts`, `src/tools/painel-arcade/{avancado,em-teste}.ts`, `bench.ts`, 3 diag (o tipo `'tempo'`), `package.json` (script `diag:arcade-batalha`),
`src/tools/visao/LEIA-ME.md`, `docs/parametros.md` (gerado). Não toquei `lancamentos.ts`.
