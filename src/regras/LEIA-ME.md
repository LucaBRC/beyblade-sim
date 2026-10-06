<!-- claude---(a2-ganchos) -->
# regras

As **regras de jogo** que antes moravam em `src/sim/` (decisão 11 do dono, trilha a2-ganchos): a camada arcade (`arcade*.ts`) e a crista que
segura (`crista-segura.ts`). O sim não as conhece. Ele declara **ganchos** (`src/sim/ganchos.ts`, a tabela está em `src/sim/LEIA-ME.md`) e este
bloco os implementa e os registra: `ganchos-jogo.ts` monta o objeto de ganchos e `mundo.ts` (`criarMundoDeJogo`) cria o mundo do sim com ele.

## Fronteira

- Importa `src/core/` e, do sim, só `corpo.ts`, `impulsos.ts`, `arena.ts`, `comandos.ts`, `ganchos.ts` e `mundo.ts` (tabela em `tests/arquitetura/fronteiras.ts`).
- Quem importa: o `content` (só o contrato `arcade.ts`: `RegrasArcade`, `SEM_ARCADE`, `perdaPassiva`, tipos de atributos) e `tools`/testes.
- Determinismo igual ao do sim: só + − × ÷ e `sqrt` no caminho quente (o teste `sem-transcendentais` varre esta pasta).

## Como usar

- `criarMundoDeJogo({ ...OpcoesMundo, arcade })` em vez de `criarMundo` quando a partida tem regras (a batalha, o replay, os diagnósticos do arcade).
  O mundo ganha `arcade` e `estadoArcade`. Sem `arcade` e sem `arena.cristaSegura`, nada age e o hash é o da física pura.
  `criarMundo({ arcade })` não compila (`arcade?: never`): as regras só entram por aqui.
- A **ordem** é contrato: em `antesDoSolver`, atração → ímã → crista → janelas dos golpes → retratos do v e do L (o retrato lê o v que a crista mexeu).
  Mudar a ordem muda o hash de batalhas que os replays gravados não cobrem; a trava é `tests/sim/trava-ganchos.test.ts`.
- Regra nova: uma função aqui, chamada de dentro de um gancho de `ganchos-jogo.ts`; precisa de ponto novo no passo, gancho novo em `src/sim/ganchos.ts`
  (um commit próprio) e o número novo no hash só quando ligada (marcador com sinal negativo, como `numerosArcade`).

## Arquivos

| Arquivo | O que faz |
|---|---|
| `arcade.ts` | o contrato `RegrasArcade`, `SEM_ARCADE`, `regrasArcade`, `perdaPassiva`, `numerosArcade` (hash) <!-- claude---(a1-colunas) -->; a validação, a perda passiva e o hash moram em `arcade-validar.ts`, `arcade-perda.ts` e `arcade-numeros.ts` (reexportados por `arcade.ts`) |
| `arcade-jogo.ts` | estado (`EstadoArcade`), atração, dano extra, 1º choque, hash do estado |
| `arcade-contatos.ts` | teto de força do par (`limitarChoque`), tração da ponta, devolução do giro (`ganchosDeGiro`) |
| `arcade-golpes.ts` | as janelas dos golpes manuais (Investida, Bloqueio, Desvio) |
| `arcade-conservar.ts`, `arcade-estabilidade.ts`, `arcade-ima.ts`, `arcade-equilibrio.ts`, `arcade-handicap.ts`, `arcade-status.ts`, `arcade-triangulo.ts`, `arcade-pressao.ts` | conservar energia e teto de devolução, firmeza do eixo, ímã do centro, equilíbrio/elástico, handicap de massa, modelos de status, dano por velocidade, pressão por choques repetidos |
| `crista-segura.ts` | a crista que segura (regra de jogo, `Arena.cristaSegura`) |
| `ganchos-jogo.ts`, `mundo.ts` | o registro nos ganchos do sim e `criarMundoDeJogo` |

## Os botões (`RegrasArcade`)

`arcade` (parcial de `RegrasArcade`, `arcade.ts`): as regras do modo Arcade. Padrão `SEM_ARCADE` = a física pura;
só a batalha liga (o content compila de `data/arcade.ts` em `compilar-arcade.ts`). A bancada, a calibração, a
fidelidade e os replays rodam sem. Com regras, os números entram no `hashMundo`.

| Campo de `RegrasArcade` | Padrão | O que faz |
|---|---|---|
| `forcaChoque` | `null` | N: o impulso normal do par bey × bey num passo fica ≤ F·dt (dividido igual pelos pontos, campo `tetoNormal` do contato, aplicado na passada normal). Atrito, Δv e ΔL saem do mesmo jn; o choque dura ~J/F e o ponto sai do flanco do dente |
| `soPrimeiroChoque` | ausente (`false`) | <!-- claude---(teto-primeiro-choque) --> toggle: o teto de `forcaChoque` vale só no 1º choque de cada par (até a chave sair de `emContato`; `EstadoArcade.choqueFeito`, `fecharPrimeiroChoque`); depois o empurrão segue a velocidade real. Hash: marcadores −6 (regra) e −7 (pares feitos) |
| `firmeza` | `null` | <!-- claude---(arcade-feel) --> 1/s: depois do passo, o L de cada bey ativo gira para a vertical (s·|L|·ŷ, s = sinal de L·ŷ) à taxa f·min(1, \|giro\|/300 rad/s), com \|L\| fixo (`arcade-estabilidade.ts`) |
| `tracaoPonta` | `null` | <!-- claude---(arcade-feel) --> multiplica o F̂ de Contensou do contato da ponta (campo `tracao` do contato, `tracionarPonta` em `arcade-contatos.ts`, lido no `preparar`): só o limite da translação; o atrito de giro (a·M̂) fica |
| `hp` | `null` | <!-- claude---(arcade-regras) --> divide a perda passiva (ar + ponta) de todos; com `corpos`, a de cada um é 1/(hp·STA) (`perdaPassiva`): a ponta no gancho de giro (`arcade-contatos.ts`), o ar no `spec.ar.c` (o content, `comArcade(spec, a, corpo)`) |
| `danoEscala`, `danoTeto`, `danoRampa` | `null` | rad/s por N·s, fração do giro de lançamento, s: no tick com jn > 0 no par bey × bey, cada lado perde Δω = escala·jn·ATK do outro/DEF próprio·smoothstep((t − 1º choque)/rampa), até o teto por sequência de choque, como custo de giro (L·(1 − Δω/\|giro\|)); `arcade-jogo.ts`. Estado (1º choque, giro de lançamento, dano da sequência) em `Mundo.estadoArcade`, no hash só com o dano ligado |
| `atracao` | `null` | N: força horizontal que puxa cada bey para o outro, com a gravidade; cai a zero abaixo de 5 cm entre centros; ignora quem saiu (`arcade-jogo.ts`) |
| `corpos` | `null` | ATK, DEF e STA por corpo (do content: `atributos-arcade.ts` + o ajuste do dono, `ajuste-atributos.ts`). Com eles, a fração da batida (`giroPancada`) fica por corpo: min(1, giroPancada·ATK do outro/DEF próprio) |

O replay com `arcade` (`src/tools/replay.ts`, `Replay.arcade`) leva tudo isso resolvido; ausente, a física pura (os replays de antes, mesmos hashes).
