<!-- claude---(leia-mes) -->
# tools

Ferramentas de desenvolvimento: bancada sem tela, replays de referência, visão de batalha e laboratório, painel de parâmetros,
diagnósticos, catálogo e a infraestrutura de trabalho com vários agentes. Fica fora do build final do jogo.

## Fronteira

- Importa tudo de `src/` (core, sim, content, game). **Ninguém importa `tools`.**
- Node: `tools/` em geral pode usar `node:*`. A visão (`src/tools/visao/`) roda no navegador: `three` e `tweakpane` sim, `node:` não.
  A página de determinismo (`src/tools/determinismo/`) também roda no navegador, sem pacote algum, e lê `tests/replays/*.json` por `import.meta.glob`.
  A janela arcade (`src/tools/painel-arcade/`) roda no navegador sem pacote: o `three` das fotos fica em `visao/fotos-beys.ts`. <!-- claude---(janela-arcade) -->
- Regras em `tests/arquitetura/fronteiras.ts` (as pastas `visao` e `determinismo` têm regra própria).

## Mapa (comando → pasta)

| Comando | Pasta | Faz |
|---|---|---|
| `npm run solo -- <bey> [--segundos N …]` | `bancada/solo.ts` | um bey sozinho no BB-10, até parar |
| `npm run bench -- <a> <b> [-n 200]` | `bancada/bench.ts` | N sementes do mesmo duelo (medida pesada: `npm run medir -- bench …`) |
| `npm run dev` | `visao/` | tela de batalha, laboratório e painel F1: ver `visao/LEIA-ME.md` |
| `npm run dev` + **J** na batalha | `painel-arcade/` | janela dos botões arcade, ao lado da batalha (`painel-arcade/LEIA-ME.md`) <!-- claude---(janela-arcade) --> |
| `npm run dev` + **F2** na batalha | `ajustes/` | janela de ajustes: todo o catálogo, busca, restaurar e perfis (`ajustes/LEIA-ME.md`) <!-- claude---(ajustes) --> |
| `npm run dev` + **Z X D** / **Num 1 2 3** na batalha | `controles/` | os golpes manuais: `controlador.ts` liga o `game` (`Controles`) ao mundo, no tick, antes de cada passo; só a rodada ao vivo no modo Arcade (`visao/LEIA-ME.md`) <!-- claude---(controles-manuais) --> |
| `npm run catalogo` | `catalogo/` | gera `docs/parametros.md` a partir de `data/` |
| `npm run replays:regerar` | `node/regerar-replays.ts` | refaz `tests/replays/*.json` (só quando a física mudou de propósito) |
| `npm run determinismo:navegador` | `determinismo/` | roda os replays no navegador e confere os hashes |
| `npm run calibrar` | `calibrar/` | busca de tuning contra os alvos (medida pesada: `npm run medir -- calibrar`) |
| `npm run oraculo` | `oraculo/` | nosso sim × MuJoCo × fórmula (ver `oraculo/LEIA-ME.md`; medida pesada: `npm run medir -- oraculo`) |
| `npm run diag:coice` | `coice/` | de onde vem o coice bey × bey no manifold |
| `npm run vfx:impactos` | `diag/impactos-vfx.ts` | percentis que fixam os níveis do VFX |
| `npm run trava:fidelidade` | `node/travar-fidelidade.ts` | hash dos limites de `tests/fidelidade/` (só com o OK do dono) |
| `npm run portao` / `medir` / `trilha` | `portao/`, `fila/` + `carimbo/`, `trilha/` | trabalho com vários agentes (`docs/agentes/LEIA-ME.md`) |

Sem comando próprio: `replay.ts` (o formato do replay, `rodarReplay` e `montarMundoDoReplay`, a montagem que a visão também usa em `?replay=<nome>`), <!-- claude---(replay-visao) --> `node/carregar-dados.ts` (carrega `data/` no Node), `bancada/duelo.ts`,
`bancada/lab.ts` e `bancada/lancamentos.ts` (o que `solo` e `bench` usam; `lab.ts` é a bancada no estádio de laboratório), `diag/` (scripts
`node src/tools/diag/<arquivo>.ts`, ver `diag/LEIA-ME.md`) e `painel/` (a rota de Salvar do F1, ver `painel/LEIA-ME.md`).

## Os botões

A bancada e a visão não têm parâmetro de física próprio: leem `data/` pelo `content`. Todos os números de `data/`, com unidade humana: [`docs/parametros.md`](../../docs/parametros.md). O que elas definem é o cenário:
`bancada/lancamentos.ts` (quatro estilos de lançamento, posição, perturbação pelo PRNG), `CADA_CONTATO` em `visao/batalha.ts` (10 ticks) e as
opções de linha de comando de cada script (veja o cabeçalho do arquivo). Para mudar a física, veja `data/LEIA-ME.md`.

## Como estender

- **Ferramenta nova:** pasta própria `src/tools/<nome>/`, com `LEIA-ME.md`. Script de Node ganha uma linha em `package.json`.
  Se for pesada (mais de ~1 min), o `package.json` precisa dela para o `npm run medir -- <script>` achar.
- Pasta nova dentro de `src/` (fora de `tools/`): regra na tabela de `tests/arquitetura/fronteiras.ts` e linha na tabela do `LEIA-ME.md` da raiz.
- Replay novo: 1 linha em `node/regerar-replays.ts`, depois `npm run replays:regerar`.
- Ferramenta de diagnóstico não mexe no sim: use clone, sombra ou variante só em memória (padrão de `diag/`).

<!-- claude---(infra-agentes) -->
## Trabalho com vários agentes

Ver `docs/agentes/LEIA-ME.md`. `portao/` (`npm run portao`: tsc, testes e vazão), `fila/` (`npm run medir -- <script>`: uma medida
pesada por vez entre worktrees), `carimbo/` (o commit de cada medida) e `trilha/` (`npm run trilha -- nova|fim <nome>`: worktree
com junction do `node_modules`).

## Exceções de determinismo

As ferramentas não entram na regra 7 (rodam só em desenvolvimento), mas **a página de determinismo e a visão rodam o sim no navegador**:
é lá que uma diferença de `Math.sin/cos/atan2` entre motores apareceria. Desde `358dcc9` o laço não tem nenhuma (trig própria,
`src/sim/LEIA-ME.md`, "Determinismo"); a página `determinismo/` confere os 6 replays no Chrome. `src/tools/diag/trig-comparar.ts` mede o
erro da trig própria. <!-- claude---(docs-v1) -->
