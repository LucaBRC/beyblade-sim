<!-- claude---(leia-mes) -->
# visao

A tela do simulador no navegador (Three.js): batalha entre dois beys, laboratório, painel de parâmetros e efeitos. É
depuração e vitrine: **só lê o sim, nunca escreve nele**. Roda com `npm run dev`.

## Fronteira

- Bloco `visao` em `tests/arquitetura/fronteiras.ts`: importa tudo de `src/`, pode usar `three` e `tweakpane`, **não** pode usar `node:`.
- O que precisa de disco (Salvar do painel) passa por uma rota do Vite em `src/tools/painel/`, não por aqui.
- Os dados chegam por `carregarDadosNavegador` (`import.meta.glob` de `data/`), o mesmo `validarModulos` do Node.

## Telas

| URL (depois de `npm run dev`) | O que é |
|---|---|
| `/src/tools/visao/` | batalha: dois beys no BB-10 (ou no laboratório, tecla **E**), HUD, VFX, painel F1 |
| `/src/tools/visao/lab/` | laboratório sozinho: dois beys no `lab-padrao` mexido por sliders |
| `/src/tools/visao/modelos/` | vitrine dos 4 beys em `.glb`; não usa o sim |
| `/src/tools/painel-arcade/` | janela dos botões arcade (tecla **J** na batalha), em outra aba ou monitor: `src/tools/painel-arcade/LEIA-ME.md` <!-- claude---(janela-arcade) --> |

### Batalha (`main.ts`)

Teclas: **Espaço** pausa · **R** relança (semente nova) · **Shift+R** repete a semente · **1–9** bey vermelho · **Shift+1–9** bey azul
(na ordem alfabética dos ids de `data/beys/`) · **L** câmera lenta (×0,1) · **M** modelo `.glb` ou contorno da física · **C** marcas de choque ·
**E** cicla BB-10 → lab-padrao → demais laboratórios carregados → BB-10 · **F1** painel de parâmetros · **J** janela dos botões arcade (`canal-arcade.ts`) ·
**V**, **Q**, **I** efeitos (ver `vfx/LEIA-ME.md`) · **T** fonte do rastro · **G** giro visual × ângulo verdadeiro · **N** mudo, **-** e **=** volume (ver `sfx/LEIA-ME.md`).
<!-- claude---(arenas-codex) claude---(main-enxuto) claude---(janela-arcade) as teclas saíram do cabeçalho do main.ts -->
**K** / **Shift+K** cicla o modo do bey vermelho / azul (4D: frame e ponta; dual-spin: o lado) e relança com a mesma semente; o nome do modo
aparece na linha do bey no HUD. Bey sem `modos`: K não faz nada. <!-- claude---(sistema-4d) -->

**Ordem das teclas 1–9:** os 9 primeiros ids em ordem alfabética; bey novo antes no alfabeto (ex.: `big-bang-…`, `diablo-…`) empurra os outros e o 10º em diante fica sem tecla. <!-- claude---(sistema-4d) -->
Com a pausa ligada, **.** avança 1 tick e **Shift+.** avança 10 (na batalha e no replay; o render alcança o sim na hora). <!-- claude---(replay-visao) -->

<!-- claude---(arenas-codex) -->
Parâmetros de URL: `?semente=N` (repete uma rodada), `?modo=contorno`, `?painel=1` (painel F1 já aberto), `?estadio=lab` (alias de `lab-padrao`)
ou `?estadio=<id>` (ex.: `lab-stamina`; id desconhecido abre BB-10). Só no `lab-padrao` valem os sliders
(`?altura=45&inclinacao=90&aberturas=3&largura=16&raio=300&crista=1`, em mm e graus). `?replay=<nome>` abre um replay gravado (abaixo).

<!-- claude---(pos-rodada) -->
**Fim da rodada no BB-10 (pós-rodada):** o estádio fica numa mesa de madeira (1,2 × 0,8 m, chão da sala 0,75 m abaixo) e a câmera
abre para mostrá-la. A rodada não congela no resultado: o bey que sai voa por cima da parede, cai na mesa e para; no sleep-out o
perdedor para; o vencedor continua girando até parar sozinho ou até **R**. O resultado é registrado uma vez e aparece na faixa
do `aviso-resultado.ts`. Quem decide é o mundo: `Ciclo` (`vfx/ciclo.ts`) e o passo a passo só seguem depois do resultado se
`rodada.mundo.posRodada` existe. Nos laboratórios (sem mesa) e no replay, o fim é o de antes. Física em `src/sim/LEIA-ME.md` (`posRodada`).

### Replay na batalha

<!-- claude---(replay-visao) -->
`/src/tools/visao/?replay=duelo-pegasus-ldrago` abre `tests/replays/duelo-pegasus-ldrago.json` (`?replay=sem-manifold/duelo-pegasus-ldrago`, a subpasta). O
nome passa por `^[a-z0-9/-]+$` antes do `fetch('/tests/replays/<nome>.json')`: o Vite serve o JSON cru, e um arquivo que não existe volta como o
`index.html` do fallback de SPA (a visão confere o tipo e diz "não encontrado"). Só replays de 2 beys (os `solo-*` não abrem).

- **Mesma montagem do Node:** o mundo sai de `montarMundoDoReplay` (`src/tools/replay.ts`), a mesma função do `rodarReplay`; os comandos entram pela
  fila no tick deles. A pasta `sem-manifold/` liga `{ manifold: false, warmStart: false }`, como o teste dela (o formato do replay não guarda isso).
- **Conferência ao vivo:** cada tick passa pelo `avancar` da batalha (o caminho do laço de quadro). Em todo tick com hash gravado (a cada `HASH_A_CADA`
  e no último) a visão calcula `hashMundo` e compara: o HUD mostra `tick N · hash ok (k/total)` ou `DIVERGIU no tick N (gravado …, obtido …)`. Os fatos
  de contato do VFX ficam ligados: são só saída, fora do hash.
- **Fim:** o replay anda até o último tick (o fim da rodada pelas regras não para nada) e mostra `FIM DO REPLAY` com o placar. **R** recomeça; os
  números, a tecla **E**, os sliders e o painel F1 não valem no replay (mudariam o resultado).
- Teste sem tela: `tests/tools/replay-visao.test.ts` (os 3 replays de duelo inteiros pelo caminho da visão).

### Laboratório na batalha

<!-- claude---(arenas-codex) -->
A tecla **E** percorre `bb10`, `lab-padrao` e os outros ids na ordem de `dados.laboratorios` (carga ordenada por arquivo).
Hoje: `bb10` → `lab-padrao` → `lab-ataque` → `lab-blocos` → `lab-compacta` → `lab-crista-dupla` → `lab-stamina` → `bb10`.
O HUD mostra o nome do dado, altura da parede, número de saídas e raio do piso nas arenas novas.
No `lab-padrao` aparece o painel de sliders de `lab/painel.ts` (altura e inclinação da parede, número e largura das aberturas, raio do piso, **caixa da crista**
liga/desliga, semente). Mexer num slider recompila o estádio e relança com a mesma semente. A caixa da crista tira a crista de `lab-padrao` (`?crista=0`).
Os sliders reescrevem os valores em `variante` e mantêm o rótulo anterior do padrão. Nas outras arenas o painel fica escondido
e a compilação usa o dado original com tuning (veja `src/tools/painel/LEIA-ME.md` para o que o F1 pode mexer no lab).

## Arquivos

| Arquivo | O que faz |
|---|---|
| `main.ts`, `index.html` | a tela de batalha: laço de quadro, teclas, ligação de tudo |
| `batalha.ts` | a rodada: monta o mundo, lança (lançamento normal perturbado pela semente), avança um tick, relata choques e o fim; `criarContexto` do BB-10 |
| `estadio-visao.ts` | `montarEstadio`: BB-10 (grade) ou laboratório (chão analítico) → contexto da rodada e malhas |
| `ciclo-estadio.ts` | ciclo puro de ids e seleção por URL, com o alias `lab` → `lab-padrao` | <!-- claude---(arenas-codex) -->
| `cena.ts`, `contorno-malha.ts`, `choques.ts` | estádio em grade, bey pelo contorno da física, marcas de choque |
| `modelos-batalha.ts` | bey bonito em `.glb` (`public/modelos/`, gerado por `npm run pipeline:modelos`; não versionado) |
| `hud.ts` | texto do HUD: nomes, rpm, placar da rodada, fato que encerrou |
| `aviso-resultado.ts` | a faixa de vitória por cima da cena (quem venceu e por quê), sem pausar; `main.ts` chama `mostrarAviso(rodada)` por quadro <!-- claude---(pos-rodada) --> |
| `mesa-visao.ts` | a mesa de madeira (textura procedural em `CanvasTexture`), os pés e o chão da sala, da `Mesa` do contexto <!-- claude---(pos-rodada) --> |
| `modos-visao.ts` | o modo escolhido de cada lado (K / Shift+K), sobre as funções puras de `content/modos-bey.ts` <!-- claude---(sistema-4d) --> |
| `replay-visao.ts` | `?replay=<nome>`: carga do JSON, sessão (montagem do `rodarReplay`, conferência dos hashes, fim) e o avanço tick a tick da pausa |
| `painel.ts`, `painel-estilo.ts` | painel F1 (Tweakpane), ver `src/tools/painel/LEIA-ME.md` |
| `canal-arcade.ts`, `fotos-beys.ts` | o lado da batalha da janela arcade (canal, tecla J, física pura, Salvar pelo F1) e as fotos `.glb` dos cartões dela <!-- claude---(janela-arcade) --> |
| `lab/` | `main.ts` (tela do laboratório sozinho), `painel.ts` (sliders e `variante`), `malha-lab.ts` (piso e parede) |
| `modelos/` | vitrine `.glb` |
| `vfx/` | efeitos vindos dos fatos do sim (`vfx/LEIA-ME.md`) |

## Os botões

A visão não tem parâmetro de física. Os sliders do laboratório e o painel F1 (que mexe nos números calibráveis do catálogo,
[`docs/parametros.md`](../../../docs/parametros.md)) só mudam o que o `content` entrega ao sim; a rodada seguinte já nasce com eles.
Mudar o look ou a qualidade do VFX é em `vfx/` (`looks.ts`, `QUALIDADES`).

## Como estender

- **Tecla ou slider novo:** ramo em `main.ts` (batalha) ou controle em `CONTROLES` de `lab/painel.ts` (o `variante` aplica no `EstadioLab`).
- **Estádio novo na troca da tecla E:** um novo `data/estadios/lab-<id>.ts` carregado entra automaticamente no ciclo; não precisa alterar `main.ts`. <!-- claude---(arenas-codex) -->
- **Efeito novo:** `vfx/` (receita + chamada; veja o LEIA-ME de lá). O efeito lê fatos; nunca mexe no mundo.
- Regra: nada aqui escreve em `Mundo`, `Corpo` ou na fila de comandos fora do lançamento da rodada (`batalha.ts`).

## Exceção de determinismo

A visão roda o sim no navegador: é onde o `Math.sin/cos/atan2` do motor do navegador entraria no estado. Desde `358dcc9` o sim, o core e o
content não chamam nenhuma (`src/sim/LEIA-ME.md`, "Determinismo"). <!-- claude---(docs-v1) --> O que a visão em si calcula (poses, malhas, câmera) não volta para o sim.
