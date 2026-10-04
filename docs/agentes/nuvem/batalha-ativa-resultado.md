<!-- claude---(batalha-ativa) resultado da tarefa de código de 04-10-2026 (leva 3), branch trilha/batalha-ativa -->
# Batalha ativa: resultado

As cinco propostas do `arcade-ativo-resultado.md` estão implementadas, **cada uma atrás de um toggle DESLIGADO** (linha própria no Em teste da janela J).
Com todos desligados nada novo entra na fila de comandos: o hash e os replays de antes não mudam (teste em `tests/game/batalha-ativa.test.ts`, último caso, e os replays do portão).

## O que entrou

| # | Proposta | Toggle (`controles.…`) | Teclas (1P · 2P) | Arquivo novo |
|---|---|---|---|---|
| 1 | A: Investida em duas fases | `investida.duasFases` | A (toque) · Num 4 | `src/game/investida-toque.ts` |
| 2 | Barra começando vazia | `barra.vazia` (desligado = `barra.inicial` 0,7) | — | (3 linhas em `controles.ts`) |
| 3 | Status por golpe (§3: só impulso e preparação) | `investida.statusGolpe` | — | `src/game/investida-status.ts` |
| 4 | C: Inclinar / órbita | `orbita.ligado` | W centro, U borda (segurar) · Num 5, Num 6 | `src/game/orbita.ts`, `src/game/cpu-ativa.ts` |
| 5 | D: Especial | `especial.ligado` | P · Num 7 | `src/game/investida-especial.ts` |

Teclas conferidas contra `data/controles.ts`/`teclas.ts`/`visao/*` (as ocupadas são B C E F G H I J K L M O Q R S T V Y Z X D, Espaço, Esc e os números): A, W, U, P e o numérico 4–7 estavam livres.
Cada número novo tem faixa e fonte em `data/controles.ts` e valor de partida em `data/tuning/controles.ts`; o catálogo (`docs/parametros.md`) foi regerado.

### Como cada uma funciona (resumo; detalhe em `src/game/LEIA-ME.md`)

- **A.** A preparação (0,25 s) refaz a mira a cada tick e trava nos últimos `travaS` = 0,08 s. Na estocada, a tecla A gasta `toqueCusto` = 0,15 de barra e gira a direção até 20° (`toqueSen` 0,342) **se o rival saiu do cone de 15°** (`coneCos` 0,966). Um toque por estocada, antes do 1º contato, um `ComandoImpulso` na fila (replay reproduz). O giro usa seno/cosseno **constantes** (o cosseno sai de uma raiz): nenhuma trigonometria no laço.
- **Duas fases × teleguiada (as duas ligadas):** a preparação segue o rival (duasFases), a estocada é guiada até o 1º contato (teleguiada, `investida-guia.ts`, intocada). Como a guia já corrige a rota, **o toque fica recusado sem custo** (HUD: "toque: a teleguiada já segue o rival"). Só duasFases = rota travada + 1 toque; só teleguiada = rota guiada, sem toque. Testado em `tests/game/batalha-ativa.test.ts`.
- **Barra vazia.** Só o valor inicial do construtor dos `Controles`.
- **Status por golpe.** `1 + k·(atributo − 1)`, k = 0,25, atributo preso em 0,7–1,5: o ATK escala o `impulso` da Investida (±12,5%) e o SPD encurta a preparação (até −0,06 s com SPD 1,5; +0,036 s com 0,7) e reforça o Inclinar. Dano, defesa e duração não mudam. A foto (`CorpoFoto`) ganhou `atk`/`spd` opcionais, lidos de `m.arcade.corpos` em `fotoDoMundo`. **O SPD só existe com `arcade.statusModelo` > 0**; sem ele vale 1 (só o ATK age).
- **C (Inclinar).** Segurar W/U empurra o bey, radialmente, para o centro/borda com `aceleracao` 0,15 m/s², um impulso a cada `cadaS` = 0,01 s (a taxa é o limite que o doc pedia; 3 ticks seriam ~670 comandos/s). Sem barra. Soma com o ímã do centro (que é física), nunca o anula. A CPU usa em `cpu-ativa.ts` (arquivo novo; `cpu-esperta.ts` não foi tocado): vai para o centro quando passa de `desvio.bordaFracao`, e toca (A) depois do tempo de reação do nível. Sem sorteio: o PRNG da CPU não muda.
- **D (Especial).** Mesma Investida com outros números: preparação 0,45 s, ataque 1,6, teto do choque ×5, `custoGiro` 8%. Só sai com a barra **cheia** e giro ≥ 60% do de lançamento (`estadoArcade.lancamento`). A CPU o usa com o rival exposto (recuperando ou lento), perto, e girando menos que ela. **Sem comando novo no sim.**

## Medida (comando e carimbo)

`npm run medir -- diag:batalha-ativa --sementes 60` — carimbo **d145ab7** (sem `*`), BB-10, Storm Pegasus × Rock Leone, triângulo inteiro ligado (Investida, Bloqueio, Desvio), 60 sementes × até 20 s por config.
1P = CPU **difícil** (nível 3, dirigida pelo script com `decidirEsperta` + `cpu-ativa.ts`), 2P = **CPU de hoje** (nível 0). Script: `src/tools/diag/batalha-ativa-medida.ts` (minutos de CPU no total, bem abaixo do teto de 20–30 min).
Um golpe "acerta" quando há choque bey × bey na fase `investindo`; as estocadas que acertam e **acabam a rodada antes da janela fechar** estão dentro do acerto e contadas à parte (a medida da teleguiada as deixava de fora).

| config | acerto 1P difícil | acerto 2P hoje | acertou e rodada acabou antes da janela | duração média | fins < 3 s |
|---|---|---|---|---|---|
| base (nada novo) | 16/32 (50%) | 35/88 (40%) | 0 | 6,23 s | 20/60 (33%) |
| duas fases | 16/21 (76%) | 42/81 (52%) | 1 | 5,68 s | 20/60 (33%) |
| duas fases + teleguiada | 13/16 (81%) | 52/72 (72%) | 0 | 4,53 s | 23/60 (38%) |
| barra vazia | 12/26 (46%) | 32/68 (47%) | 0 | 7,15 s | 10/60 (17%) |
| status por golpe | 7/27 (26%) | 39/92 (42%) | 0 | 6,15 s | 23/60 (38%) |
| inclinar | 15/26 (58%) | 36/84 (43%) | 0 | 7,08 s | 16/60 (27%) |
| especial | 17/32 (53%) | 36/84 (43%) | 2 | 5,85 s | 21/60 (35%) |

(toques dados com duas fases: 59, de um total de 102 estocadas dos dois lados; número de estocadas por lado na coluna de acerto.)

### O que os números dizem (e o que não)

- **Duas fases sobe o acerto dos dois lados** (CPU de hoje 40→52%, difícil 50→76%) sem encurtar as rodadas (fins < 3 s iguais): é a resposta ao "segue e dá a pancada" sem virar míssil. **As duas juntas** sobem a CPU de hoje a 72% e a duração cai 6,2→4,5 s: aí a teleguiada domina e o toque nem age.
- **Barra vazia é o que mais reduz rodadas curtas** (33% → 17% abaixo de 3 s) e alonga a duração (7,2 s); a Investida só sai aos ~3,3 s.
- **Inclinar** quase não muda o acerto, mas alonga a rodada (7,1 s); a CPU de hoje não o usa, só a difícil.
- **Status** ficou dentro do ruído no acerto da CPU de hoje (40→42%); o 1P difícil caiu a 26% (n = 27), mas com este n e amostras diferentes por semente não dá para atribuir ao toggle.
- **Especial:** só 2 estocadas acertaram e acabaram a rodada antes da janela; o ganho de acerto do 1P (50→53%) está no ruído.
- Ressalvas: as amostras por lado são 16–92 estocadas (erro de ±10 pontos). Um único par de beys. A CPU de hoje não responde a nenhum dos toggles novos (só aproveita o toque e o Especial). Nenhuma medida compara com jogador humano.

### Achado de design: a barra do toque

Depois de uma Investida (custo 1,0) a barra está quase vazia (enche 0,3/s). O toque (0,15) só fica disponível **~0,5 s depois do pedido** (0,25 s de preparação + ~0,25 s de estocada): na prática, só na segunda metade da estocada de 0,7 s. Isso dá a decisão "gastar ou esperar", mas é tarde para um rival que saiu do cone logo no começo.

## Portão

`npx tsc --noEmit -p .` limpo; `npm run portao` (d145ab7): tsc ok, vazão ok (10 463 ticks/s), vitest 1 499 verdes e **1 falha, `tests/tools/electron.test.ts`, que também falha no master `5c63c7b`** (caminho `D:/` no Linux). Replays e fronteiras verdes sem regerar nada: confirma que, desligados, os toggles não mudam o hash.

## Perguntas para o dono (não decidi)

1. **Duas fases × teleguiada:** valem juntas hoje com a regra "teleguiada ganha, o toque fica recusado". Ficam as duas opções lado a lado no Em teste, ou uma substitui a outra? (A tabela mostra que as duas juntas dão 72% à CPU de hoje e rodadas de 4,5 s.)
2. **Custo do toque:** 0,15 só abre na segunda metade da estocada. Baixar `toqueCusto` (ex.: 0,05) ou reservar a barra no pedido da Investida?
3. **Especial:** a barra cheia só libera o golpe (como está, não é gasta, o custo é giro) ou também é consumida? O doc diz "gasta giro, não barra" **e** "barra cheia"; implementei a leitura literal.
4. **Inclinar:** radial (centro/borda) como está, ou o "troca o ângulo da trajetória" do doc (tangencial, para orbitar)? O radial foi o que resolve "segurar a borda".
5. **Status por golpe:** k = 0,25 dá ±12,5% (o doc fala em "até +25%"): subir `statusK` (a faixa vai até 0,25 pela regra do plano), ou mudar a regra?

## Arquivos

Novos: `src/game/{investida-toque,investida-status,orbita,cpu-ativa,investida-especial}.ts`, `tests/game/batalha-ativa.test.ts`, `tests/game/batalha-ativa-especial.test.ts`, `src/tools/diag/batalha-ativa-medida.ts` (+ script `diag:batalha-ativa` no `package.json`), este documento.
Mexidos (ganhos marcados `claude---(batalha-ativa)`): `data/controles.ts`, `data/tuning/controles.ts`, `src/content/{controles,parametros}.ts` (só a **linha 48 das unidades**, sem linha nova), `src/game/{controles,controles-tipos,golpes,investida}.ts`, `src/game/LEIA-ME.md`, `src/tools/controles/{controlador,teclas}.ts`, `src/tools/visao/{canal-arcade,interface-batalha}.ts`, `src/tools/painel-arcade/{em-teste,modelo}.ts`, `tests/content/controles.test.ts` (o `barra` ganhou `vazia: 0`), `tests/tools/painel-arcade.test.ts`, `docs/parametros.md` (regerado).
**Para o merge:** conflitos esperados em `em-teste.ts` (concatenar), `data/controles.ts`, `data/tuning/controles.ts`, `parametros.ts:48` e `modelo.ts:46`; este usa `CHAVES_DE_CONTROLES_EM_TESTE` (derivada do Em teste) no lugar de `p.chave !== 'controles.investida.teleguiada'`. `canal-arcade.ts` ganhou `INTERRUPTOR_DA_CHAVE` (de `controlador.ts`) para os interruptores que não são o `ligado` do grupo.

## Limites

- Inclinar, barra vazia e o Especial só agem com **algum golpe ligado** (sem controlador não há teclas nem barra).
- A tela e as teclas novas não foram vistas (sem GPU/tela aqui): `interface-batalha.ts` só ganhou o encaminhamento das teclas (keydown/keyup) para `Controles`; o que roda é testado em Node. O HUD não mostra o toque nem o Especial além da mira e da fase que já existem.
- `tests/tools/electron.test.ts` falha também no master (`5c63c7b`): caminho de Windows (`D:/app/...`) no Linux; não é desta trilha.
