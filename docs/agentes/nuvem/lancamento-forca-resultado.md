<!-- claude---(lancamento-forca) -->
# Força do lançamento (1ª fatia do F4), resultado, 04-10-2026

Tarefa `docs/agentes/nuvem/lancamento-forca.md`. Branch `trilha/lancamento-forca` (também em `claude/lancamento-forca-4acqdt`). **Padrão do jogo intacto:**
toggle desligado, hash e replays iguais (a camada arcade desligada nem ganha o campo novo, então o JSON dos replays também não muda).

## O que entrou

- **Toggle em teste** `arcade.lancador.ligado` (linha "Força do lançamento" no Em teste; `data/tuning/arcade.ts` = 0). Ligado, a força de cada lado
  (fração do giro máximo, presa em `[forcaMin, forcaMax]`) multiplica o **giro e a velocidade de saída** do lançamento, depois da perturbação (o PRNG
  da rodada não muda). Força 1 devolve o mesmo objeto: nenhuma conta nova com o toggle desligado.
- **Jogador** (lado que a CPU não joga): ajuste simples `arcade.lancador.forcaJogador` (slider do painel, linha própria no tuning, padrão 1). A tela do
  mini-jogo **não foi feita** (precisa de mockup e escolha do dono).
- **CPU**: `src/game/cpu-lancamento.ts` (novo, puro). Ponto do estilo na faixa: ataque 1,0 · equilíbrio 0,8 · defesa 0,6 · stamina 0,35 (mais fraco, fica
  no centro). Nível 1 erra ±35% da faixa e puxa 10% abaixo; nível 2 erra ±20%; nível 3 ±6%; nível 0 (a CPU de sempre) escolhe como o 2. Sorteio de um PRNG
  próprio (`semente + 4177`): não consome o da rodada.
- **Replay**: a força vai nos comandos `lancar` (giro e velocidade) e, ligada, em `ArcadeDaBatalha.lancador`. Teste: a rodada ao vivo e `rodarReplay`
  dão o mesmo hash com força 0,7 (`tests/tools/lancamento-forca.test.ts`).
- **Chega à batalha pela camada arcade da rodada** (`arcade.lancador`, de `compilarArcade`), o mesmo caminho dos outros botões do painel. **Realista e
  Física pura não têm a força** (`presets-arcade.ts` a tira; ARCADE_NEUTRO não a tem). Pergunta 3 abaixo.

## Medida (230 s de parede, 4 núcleos, ~15 min de CPU)

Comando: `node src/tools/diag/lancamento-forca/medir.ts docs/medidas/lancamento-forca/forca.json 3` e `node src/tools/diag/lancamento-forca/resumo.ts <json>`.
Carimbo **e91f684** (o código medido; o refactor seguinte só trocou de onde a força é lida, os valores são os mesmos: o teste `chega à batalha só pela camada
arcade` cobre o caminho). BB-10, preset Arcade de hoje, 10 pares de referência × 3 sementes = **30 duelos por linha** (diferença < ~15 pontos é ruído;
os pares são enviesados para extremos). Faixa de força = os dois lados na mesma força; a linha "jogador 1,2" sobe `forcaMax` a 1,2.

| configuração | duelos | ring-out | sleep-out | teto 75 s | fins < 3 s | duração média | p50 | mesmo vencedor do padrão |
|---|---|---|---|---|---|---|---|---|
| desligado (padrão) | 30 | 37% | 53% | 10% | 37% | 16,1 s | 5,9 s | 100% |
| força 0,6 | 30 | **3%** | 97% | 0% | 10% | 14,3 s | 5,0 s | 73% |
| força 0,8 | 30 | 13% | 87% | 0% | 17% | 16,3 s | 6,7 s | 83% |
| força 1,0 (= desligado, confere) | 30 | 37% | 53% | 10% | 37% | 16,1 s | 5,9 s | 100% |
| força 1,2 | 30 | 20% | 70% | 7% | 17% | 18,6 s | 10,6 s | 80% |
| CPU × CPU nível 1 | 30 | 30% | 67% | 3% | 23% | 15,1 s | 6,5 s | 70% |
| CPU × CPU nível 2 | 30 | 13% | 83% | 3% | 27% | 12,2 s | 6,9 s | 83% |
| CPU × CPU nível 3 | 30 | 17% | 83% | 0% | 23% | 12,1 s | 6,1 s | 77% |

- A força é alavanca grande: de 1,0 para 0,6 o ring-out cai de 37% para 3% e os fins < 3 s de 37% para 10% (a medida anterior, só no giro, deu 35% → 8%).
- **1,2 não é o mais forte**: 20% de ring-out (a medida anterior, só no giro ×1,2, deu 53%). Aqui a velocidade de saída também sobe ×1,2 e a rodada
  fica mais longa (p50 10,6 s); pode ser ruído (n 30), não conclui. Não mexi na faixa.
- A escolha da CPU (níveis 2 e 3) tira ring-out e fins < 3 s do padrão (13–17% e 23–27%), sem os 10% de teto. O nível 1 (fácil) é o mais perto do padrão.
- Força média escolhida pela CPU por tipo (faixa 0,6–1,0; média sobre o sorteio; `cpu-lancamento.ts`):

| tipo | beys | nível 1 | nível 2 | nível 3 |
|---|---|---|---|---|
| ataque | 15 | 0,94 | 0,98 | 0,99 |
| equilíbrio | 11 | 0,88 | 0,92 | 0,92 |
| defesa | 12 | 0,80 | 0,84 | 0,84 |
| stamina | 8 | 0,70 | 0,74 | 0,74 |

## Proposta da tela (para o mockup do dono; nada disto foi feito)

- **Força (tempo)**: uma barra horizontal que enche e esvazia (ida e volta) em ~1,2 s; um toque (Espaço / clique) trava. Escala 0,6 → 1,0 (→ 1,2 se o dono
  abrir a faixa). **Zona doce** de 0,85 a 1,0 (a do puxão cheio): fora dela o giro cai linear até o piso 0,6, e acima da zona (se a faixa abrir) cresce o erro
  de mira, que é o `perturbar()` que já existe (posição ±5 mm, direção ±3°) multiplicado, não um ruído novo.
- **Tempo**: 5 s no total para as três escolhas, cada uma com limite próprio de ~1,5 s; passou do tempo, vale a que está na barra (a CPU escolhe no mesmo
  instante, com `forcaDaCpu`).
- **Ângulo**: ±15° em torno da direção padrão do lado, com mira simples (setas, passo de 3°) e o ângulo escolhido entra no comando `lancar` (`direcao`).
- **Estilo** (`normal`, `sliding`, `inclinado`, `fraco`) fica para a fatia seguinte; já existem em `ESTILOS`.
- O que a tela precisa de dados: `forcaMin`, `forcaMax` (já compilados), a força final por lado → `forcasDaRodada` (já aceita o valor do jogador) e o `lancador`
  do `ArcadeDaBatalha` (vai no replay).

## Perguntas ao dono

1. **Faixa**: sem linha no tuning, `forcaMin = 0,6` e `forcaMax = 1,0` (o meio de cada faixa), então o puxão mais forte é o lançamento de hoje e o slider
   `forcaJogador` não passa de 1,0. Abrir até 1,2 (como na medida anterior) é decisão sua; o resultado de 1,2 acima não confirmou os 53% de ring-out.
2. **Pontos da CPU por estilo** (ataque 1,0, equilíbrio 0,8, defesa 0,6, stamina 0,35 da faixa): aprova, ou quer a stamina mais fraca ainda?
3. **Realista**: a força só vale no modo Arcade (o Realista é "o jogo de antes"). Quer ela também lá?
4. **Nível 0 da CPU** escolhe como o 2; quer o nível 0 sem escolha (força 1 como hoje)?

## Arquivos

Novos: `src/game/cpu-lancamento.ts`, `src/tools/visao/forca-rodada.ts`, `src/tools/diag/lancamento-forca/{medir,resumo}.ts`, `tests/game/cpu-lancamento.test.ts`,
`tests/tools/lancamento-forca.test.ts`, `docs/medidas/lancamento-forca/`. Mexidos (marca `claude---(lancamento-forca)`): `data/arcade.ts`, `data/tuning/arcade.ts`,
`src/content/{arcade,compilar-lancador,compilar-arcade,presets-arcade,parametros}.ts` (parametros.ts continua em 199 linhas), `src/tools/bancada/lancamentos.ts` (`comForca`),
`src/tools/visao/batalha.ts`, `src/tools/painel-arcade/{em-teste,modelo}.ts`, `src/tools/ajustes/nomes.ts`, `docs/parametros.md` (regerado). Testes ajustados porque
`forcaMin/forcaMax` deixaram de ser "sem consumidor": `catalogo`, `ajustes-modelo`, `painel-arcade` (nenhuma tolerância mexida).
