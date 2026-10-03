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

### Batalha (`main.ts`)

Teclas: **Espaço** pausa · **R** relança (semente nova) · **Shift+R** repete a semente · **1–9** bey vermelho · **Shift+1–9** bey azul
(na ordem alfabética dos ids de `data/beys/`) · **L** câmera lenta (×0,1) · **M** modelo `.glb` ou contorno da física · **C** marcas de choque ·
**E** troca BB-10 ↔ laboratório · **F1** painel de parâmetros · **V**, **Q**, **I** efeitos (ver `vfx/LEIA-ME.md`).

Parâmetros de URL: `?semente=N` (repete uma rodada), `?modo=contorno`, `?painel=1` (painel F1 já aberto), `?estadio=lab` (abre no laboratório) e,
no laboratório, os sliders (`?altura=45&inclinacao=90&aberturas=3&largura=16&raio=300&crista=1`, em mm e graus).

### Laboratório na batalha

Na tecla **E** (ou `?estadio=lab`) o estádio vira o `lab-padrao` de `data/estadios/lab-padrao.ts`: chão analítico, parede sólida com aberturas e blocos.
Aparece o painel de sliders de `lab/painel.ts` (altura e inclinação da parede, número e largura das aberturas, raio do piso, **caixa da crista**
liga/desliga, semente). Mexer num slider recompila o estádio e relança com a mesma semente. A caixa da crista tira a crista de `lab-padrao` (`?crista=0`).
Os sliders reescrevem os valores em `variante`; o resto vem de `data/` e do tuning (veja `src/tools/painel/LEIA-ME.md` para o que o F1 pode mexer no lab).

## Arquivos

| Arquivo | O que faz |
|---|---|
| `main.ts`, `index.html` | a tela de batalha: laço de quadro, teclas, ligação de tudo |
| `batalha.ts` | a rodada: monta o mundo, lança (lançamento normal perturbado pela semente), avança um tick, relata choques e o fim; `criarContexto` do BB-10 |
| `estadio-visao.ts` | `montarEstadio`: BB-10 (grade) ou laboratório (chão analítico) → contexto da rodada e malhas |
| `cena.ts`, `contorno-malha.ts`, `choques.ts` | estádio em grade, bey pelo contorno da física, marcas de choque |
| `modelos-batalha.ts` | bey bonito em `.glb` (`public/modelos/`, gerado por `npm run pipeline:modelos`; não versionado) |
| `hud.ts` | texto do HUD: nomes, rpm, placar da rodada, fato que encerrou |
| `painel.ts`, `painel-estilo.ts` | painel F1 (Tweakpane), ver `src/tools/painel/LEIA-ME.md` |
| `lab/` | `main.ts` (tela do laboratório sozinho), `painel.ts` (sliders e `variante`), `malha-lab.ts` (piso e parede) |
| `modelos/` | vitrine `.glb` |
| `vfx/` | efeitos vindos dos fatos do sim (`vfx/LEIA-ME.md`) |

## Os botões

A visão não tem parâmetro de física. Os sliders do laboratório e o painel F1 (que mexe nos números calibráveis do catálogo,
[`docs/parametros.md`](../../../docs/parametros.md)) só mudam o que o `content` entrega ao sim; a rodada seguinte já nasce com eles.
Mudar o look ou a qualidade do VFX é em `vfx/` (`looks.ts`, `QUALIDADES`).

## Como estender

- **Tecla ou slider novo:** ramo em `main.ts` (batalha) ou controle em `CONTROLES` de `lab/painel.ts` (o `variante` aplica no `EstadioLab`).
- **Estádio novo na troca da tecla E:** hoje são dois (`ModoEstadio` em `estadio-visao.ts`); um terceiro é um ramo em `montarEstadio` e em `main.ts`.
- **Efeito novo:** `vfx/` (receita + chamada; veja o LEIA-ME de lá). O efeito lê fatos; nunca mexe no mundo.
- Regra: nada aqui escreve em `Mundo`, `Corpo` ou na fila de comandos fora do lançamento da rodada (`batalha.ts`).

## Exceção de determinismo

A visão roda o sim no navegador: é onde o `Math.sin/cos/atan2` do motor do navegador entraria no estado. Desde `358dcc9` o sim, o core e o
content não chamam nenhuma (`src/sim/LEIA-ME.md`, "Determinismo"). <!-- claude---(docs-v1) --> O que a visão em si calcula (poses, malhas, câmera) não volta para o sim.
