<!-- claude---(leia-mes) -->
# game

Placar da saga Metal: lê os fatos do sim e decide a rodada (ring out, sleep out ou empate) e a partida. O sim não sabe que o `game` existe.

## Fronteira

- Pode importar `core` e, do sim, só os contratos `comandos.ts` (o tipo `Fato`) e `bey-spec.ts`. Hoje `placar.ts` só importa `Fato`.
- Nunca mexe na física nem lê `data/`. Quem liga os dois é a ferramenta que usa o placar (`src/tools/bancada/duelo.ts` e a visão de batalha), com
  `Dados.regras` do `content`, que já vem no formato de `Regras`.

## Como funciona (`placar.ts`)

- Entrada: `Fato[]` e `Regras` (números simples). Saída: `ResultadoRodada` (`vencedor`, `finalizacao`, `tick`, `pontos`) e `Placar` (pontos, rodadas, vencedor).
- `resultadoDaRodada` pega a **primeira** eliminação de cada corpo, pelo tick e não pela ordem do array: `saiu` é ring-out; `parou` (de qualquer motivo,
  `sem-giro` ou `tombou`) é sleep-out. Quem é eliminado primeiro perde; o outro pontua.
- O que chega no mesmo tick vale **empate** (sem ponto, relança). A ordem dos fatos no array não importa.
- `somarRodada` soma o ponto e fecha a partida quando alguém chega a `pontosParaVencer`. Placar fechado recusa rodada nova (lança erro). Hoje só o teste chama `somarRodada`: nenhuma ferramenta soma partidas ainda.

<!-- claude---(controles-manuais) -->
## Golpes manuais (modo Arcade)

`controles.ts` (a barra de energia, um golpe por vez, o pedido do jogador), `golpes.ts` (a mira e os comandos do sim), `cpu.ts` (a CPU) e
`controles-tipos.ts` (a `Foto` que o game lê do mundo e os números). Inspirado no beyblade-arena (`acervo/planos/inspiracao-arena-duracao-jogo.md` §3).
O `game` não importa o `mundo`: recebe uma `Foto` (só leitura) e devolve `Comando[]` do sim (`impulso` + `golpe`, com o tick do mundo). Só `+ − × ÷` e
raiz quadrada (regra 7). Quem liga ao mundo é `src/tools/controles/controlador.ts`.

- **Barra** por lado: começa em `barra.inicial`, enche `enchePorSegundo` por s com o bey ativo e `porBatida` por batida (repartida pela parcela de agressor:
  quem vinha para cima leva até 1,5×). Custos: Investida 1,0 · Bloqueio 0,65 · Desvio 0,45. **Um golpe por vez** (a janela aberta vem da foto, lida do sim).
- **Investida (em fases, `investida.ts`; só com `controles.investida.ligado`):** PREPARAÇÃO (`preparacaoS` 0,25 s: a mira trava no pedido, nada vai ao sim, o selo do HUD mostra
  "PREPARANDO") → ESTOCADA (impulso de `impulso` m/s na mira travada; ataque ×1,0 e defesa ×1,0, a força vem do impulso; a janela acaba na 1ª sequência de choque ou em `duracao` 0,7 s)
  → RECUPERAÇÃO (sem golpe novo, atrito ×`recuperacaoAtrito`, defesa ×`recuperacaoDefesa`; `recuperacaoS` 0,6 s se acertou; se errou, isto é, nenhum choque na estocada, `recuperacaoErroS` 1,1 s e
  defesa ×`recuperacaoErroDefesa`). Sem reflexão. As fases moram no game: o que vai ao sim são comandos (a estocada e a recuperação são `ComandoGolpe` com o tick), então o replay as reproduz
  sem o game. **Bloqueio:** sem empurrão; coice ×0,35, defesa ×2,4, atrito ×2,2, devolve 1,35 do dano absorvido (×2,2 nos 0,3 s do começo).
  **Desvio:** impulso para longe do rival (misturado com a velocidade que o bey já tem, para o centro perto da borda, com teto de velocidade), solto (atrito ×0,45),
  defesa ×2,0, a ponta gasta metade do giro. O **triângulo** Investida > Desvio > Bloqueio > Investida sai desses multiplicadores (teste em `tests/game/controles.test.ts`);
  o Desvio × Bloqueio empata no contato e o Bloqueio paga o custo de giro (0,04).
- **CPU** (`cpu.ts`): só joga com `controles.cpu.ligado` (padrão 0), com `?cpu=` na URL ou com a tecla Y;  decide a cada `cpu.cadencia` s; contra a Investida do rival bloqueia (`pBloqueio`) ou desvia; perdendo (giro < `perdendo` × o do rival) desvia;
- **CPU esperta** (`cpu-esperta.ts`, claude---(cpu-esperta)): `controles.cpu.nivel` 0 = a de cima (padrão); 1/2/3 = fácil/média/difícil. Joga o triângulo: Bloqueio quando o rival está na fase preparando/investindo e perto, Desvio perto da borda (`desvio.bordaFracao`) ou com o rival acima de `velRapida`, Investida com o rival recuperando ou abaixo de `velLenta`. O tempo de reação do nível (`reacaoFacil/Medio/Dificil`) é o intervalo entre decisões; `erroFacil/Medio/Dificil` a chance de ficar sem ação. Mesmo PRNG semeado. Medida: `node src/tools/diag/cpu-esperta-medida.ts`.
  rival a menos de `alcance` e barra cheia, investe. Erra a leitura em `erroLeitura` das decisões. Semente = a da rodada (PRNG do `core`, nunca o do mundo); nunca muda atributo.
  O lado dela cede por `cedeS` s quando o humano aperta as teclas do lado.
- Os números: `data/controles.ts` (faixa e fonte do arena), valores de partida em `data/tuning/controles.ts`.

<!-- claude---(batalha-ativa) -->
## Batalha ativa (toggles em teste, todos desligados; proposta do doc `docs/agentes/nuvem/arcade-ativo-resultado.md`)

Desligados, nada novo entra na fila de comandos: o hash e os replays de antes não mudam. Cada um tem uma linha no Em teste da janela J (`src/tools/painel-arcade/em-teste.ts`).

| Toggle (`controles.…`) | Arquivo | O que faz |
|---|---|---|
| `investida.duasFases` | `investida-toque.ts` | **A.** A preparação segue o rival e trava nos últimos `travaS` (0,08 s); na estocada, a tecla **A** (Num 4) gasta `toqueCusto` (0,15) para girar a rota até 20° (`toqueSen`) se o rival saiu do cone de 15° (`coneCos`). Um toque por estocada, antes do 1º contato. |
| `barra.vazia` | `controles.ts` | A barra começa em 0 (desligado: `barra.inicial`, 0,7). |
| `investida.statusGolpe` | `investida-status.ts` | §3: o ATK escala o impulso da Investida (`1 + k·(ATK − 1)`, k 0,25, atributo preso em 0,7–1,5) e o SPD a preparação (até −0,06 s) e o Inclinar. Dano, defesa e duração não mudam. O SPD hoje é sempre 1 (o `arcade.status.modelo` saiu na trilha opcoes-j). |
| `orbita.ligado` | `orbita.ts` | **C.** Segurar **W** (Num 5) empurra o bey para o centro, **U** (Num 6) para a borda: `aceleracao` m/s², um impulso a cada `cadaS`, sem barra. Soma com o ímã do centro. |
| `especial.ligado` | `investida-especial.ts` | **D.** Tecla **P** (Num 7): uma Investida completa que gasta **giro** (8%), não barra: preparação 0,45 s, ataque 1,6, teto do choque ×5. Só sai com a barra **cheia** (não é gasta) e giro ≥ 60% do de lançamento. Precisa da Investida ligada. A CPU a usa com o rival exposto e girando menos que ela (`cpu-ativa.ts`). |

**Duas fases × teleguiada (as duas ligadas):** a preparação segue o rival (duasFases) e a estocada é guiada até o 1º contato (teleguiada, `investida-guia.ts`). Como a guia já corrige a rota, o toque fica **recusado sem custo** (HUD: "toque: a teleguiada já segue o rival"). Só uma das duas ligada: duasFases = rota travada + um toque; teleguiada = rota guiada sem toque. Teste: `tests/game/batalha-ativa.test.ts`.

A CPU usa A e C em `cpu-ativa.ts` (sem sorteio, o PRNG dela não muda): toca depois do tempo de reação do nível, e vai para o centro quando passa de `desvio.bordaFracao`. Inclinar e barra vazia só agem com algum golpe ligado (sem controlador não há teclas).

## Os botões

Os três números moram em `data/regras.ts` e aparecem no catálogo ([`docs/parametros.md`](../../docs/parametros.md), bloco "Regras"):

| Chave | Hoje | Faz |
|---|---|---|
| `regras.pontosRingOut` | 1 | pontos de quem põe o outro para fora |
| `regras.pontosSleepOut` | 1 | pontos de quem sobra girando quando o outro para ou tomba |
| `regras.pontosParaVencer` | 3 | pontos que fecham a partida |

São números crus: não têm faixa nem tuning (a coluna "Calibrável" diz `não`), e o catálogo marca que a fonte só está no comentário do arquivo.

## Como estender

- **Regra nova de pontuação:** campo novo em `Regras` (e em `data/regras.ts`, no tipo e no esquema de `src/content/`) e um ramo em `resultadoDaRodada`.
- **Formato de partida diferente** (ex.: tempo, melhor de N): mude `somarRodada`.
- **Fato novo para pontuar:** nasce no sim (`src/sim/comandos.ts` é contrato); aqui entra só o ramo que o lê.
- Teste em `tests/game/placar.test.ts`.

## Exceções de determinismo

Nenhuma: `placar.ts` não chama `Math` transcendental (só `Math.min`), e não está no laço do tick.
