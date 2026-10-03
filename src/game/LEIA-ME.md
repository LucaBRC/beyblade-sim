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
