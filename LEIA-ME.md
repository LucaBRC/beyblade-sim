<!-- claude---(arquitetura) -->
# Simulador de Beyblade (saga Metal)

Projeto pessoal: física própria em TypeScript, visão em Three.js. Spec em `docs/superpowers/specs/`.
<!-- claude---(leia-mes) -->
Objetivo da v1.0: física base sólida e o resto extremamente customizável e bem documentado. Cada bloco tem um `LEIA-ME.md` com o que faz,
o que pode importar, os botões, como estender e as exceções de determinismo.

## Comece por aqui

| Quero | Vá a |
|---|---|
| ver a batalha na tela | `npm run dev` → `/src/tools/visao/` (`src/tools/visao/LEIA-ME.md`) |
| ver todos os números (valor, unidade, faixa, fonte) | `docs/parametros.md` (gerado por `npm run catalogo`) |
| mudar um botão de jogo | `data/arcade.ts` (lançador); os outros estão na seção "Botões de jogo" do catálogo |
| entender a física | `src/sim/LEIA-ME.md` |
| trabalhar com agentes | `docs/agentes/LEIA-ME.md` |

## Blocos

Seta = "importa". Nenhuma seta volta: o sim não sabe que o content existe, e ninguém importa `tools`.

```
tools ──► content ──► regras ──► sim ──► core   <!-- claude---(a2-ganchos) -->
            ▲
data ───────┘ (só autoria)          pipeline ──► formatos-gerados   (grava data/*.gerado.ts)
```

| Bloco | Pasta | Faz | Pode importar |
|---|---|---|---|
| core | `src/core/` | vetor, quatérnio, PRNG, hash, assento e pilha das peças, trigonometria própria (`trig/`) | nada |
| sim | `src/sim/` | física a 2 kHz; só conhece o `BeySpec` e os contratos (materiais, arena, comandos); declara os **ganchos** onde as regras de jogo entram (`ganchos.ts`) <!-- claude---(a2-ganchos) --> | core |
| content | `src/content/` | valida `data/` e compila para `BeySpec`, materiais, arena e chão; lista os parâmetros (catálogo) | core, os contratos do sim (`bey-spec.ts`, `materiais.ts`, `arena.ts`) e `regras/arcade.ts` (<!-- claude---(a2-ganchos) --> tipos de atributos e regras arcade que o `compilar-arcade` e os `atributos-*` produzem), zod |
| data | `data/` | peças, beys, estádios, física, regras, botões de jogo e tuning, com fonte | `content/autoria.ts`, `content/formatos-gerados.ts` |
| pipeline | `pipeline/` | malhas do acervo → `data/*.gerado.ts` | core, `content/formatos-gerados.ts`, node |
| tools | `src/tools/` | bancada, replays, visão, painel F1, catálogo, diagnósticos, página de determinismo, infra de agentes | tudo em `src/` (visão e determinismo rodam no navegador: sem node; a página de determinismo lê `tests/replays/*.json` por `import.meta.glob`) |
| game | `src/game/` | pontua os fatos do sim (placar) | core, `sim/comandos.ts`, `sim/bey-spec.ts` |
| regras | `src/regras/` | as regras de jogo (camada arcade, crista que segura) que o sim chama pelos ganchos dele; `criarMundoDeJogo` monta a partida com elas <!-- claude---(a2-ganchos) --> | core, `sim/corpo.ts`, `sim/impulsos.ts`, `sim/arena.ts`, `sim/comandos.ts`, `sim/ganchos.ts`, `sim/mundo.ts` |

Os **contratos** entre blocos são arquivos pequenos: `src/sim/bey-spec.ts` (o que o sim aceita, com o contorno da roda),
`src/content/formatos-gerados.ts` (o que o pipeline grava), `src/sim/comandos.ts` (o que entra e sai do mundo), `src/sim/ganchos.ts` (onde as regras de jogo entram),
`src/sim/materiais.ts` (atrito e restituição por par de materiais) e `src/sim/arena.ts` (fora do estádio e saídas).
Mudar um contrato é mudar a arquitetura: faça num commit próprio e rode `npm test`.

## Rede de segurança (`npm test`)

| Guarda | Pega |
|---|---|
| `tsc` estrito | tipo errado, import sem `.ts`, forma de ponta sem modelo |
| `tests/arquitetura/fronteiras` | <!-- claude---(fronteiras-docs) --> import (estático, `import()`/`require`, `import.meta.glob`, `new URL(..., import.meta.url)`, `/// <reference>`) que cruza bloco errado, caminho não literal sem exceção em `fronteiras-excecoes.ts` (com motivo), pacote proibido, arquivo com mais de 200 linhas, pasta fora de bloco |
| `tests/arquitetura/colunas` | <!-- claude---(a1-colunas) --> linha com mais de 160 colunas nos `.ts`/`.cjs`/`.mjs` à mão de `src/`, `tests/`, `data/`, `pipeline/` e `electron/` (o limite de 200 linhas era burlado com linhas de 1 769 colunas). Fora: `*.gerado.ts`, `.json`, `.md`, `docs/`, `public/`. Isenta a linha cujo excesso é um literal indivisível (string, pedaço de template, regex) ou uma URL de comentário que sozinho já passa de 160; dois literais que cabem separados não isentam. Exceções por arquivo (com motivo) no próprio teste |
| portões analíticos (`tests/sim/`: `fluxo-livre`, `contato`, `giroscopio`, `colisao`, `arena`, `arrasto-ar`) | física que deixou de bater com a fórmula fechada |
| esquemas zod (`tests/content`) | dado sem fonte, unidade errada, peça que não existe (`arquivo → campo`) |
| catálogo (`tests/content/catalogo.test.ts`) | `docs/parametros.md` que ficou para trás de `data/`, ou chave de tuning que a compilação resolve e o catálogo não lista |
| replays (`tests/replays`) | qualquer mudança no resultado dos 4 beys sozinhos, do duelo Pegasus × L-Drago, do duelo no laboratório e das âncoras `sem-manifold/` (física, peça ou dado), até no último bit; cenário novo = 1 linha em `src/tools/node/regerar-replays.ts` |
| trava de fidelidade (`tests/arquitetura/trava-fidelidade.test.ts`) | mudança nos limites de `tests/fidelidade/` sem o OK do dono (`npm run trava:fidelidade`) |

`npm run portao` junta tsc, vitest e vazão antes de todo merge. Replay quebrou e a mudança na física foi de propósito: `npm run replays:regerar` e commit junto.

## Como mudar

| Quero | Onde | Toca em |
|---|---|---|
| mudar um botão de jogo (lançador) | `data/arcade.ts` | 1 linha; os `design` de estádio, ponta e ar moram nos próprios arquivos de `data/` (catálogo, seção "Botões de jogo") |
| ver todos os números | `docs/parametros.md` | só leitura (gerado); `npm run catalogo` regera |
| calibrar um número dentro da faixa | `data/tuning/` ou o painel F1 da tela de batalha | 1 linha (chave da faixa → valor em SI) |
| bey novo | `data/beys/` | 1 arquivo (com peças que já existem) + `npm run catalogo` + a lista de `tests/content/dados-reais.test.ts` |
| peça nova | `data/parts/<tipo>/` | 1 arquivo + entrada em `FONTES` de `pipeline/fontes.ts` + `npm run pipeline:geometria` (e `pipeline:contornos` para roda, clear wheel e track) + `npm run catalogo` + as listas fixas de `tests/pipeline/geometrias.test.ts`, `tests/pipeline/contorno.test.ts` e `tests/content/dados-reais.test.ts` |
| ponta de forma que já existe (`flat`, `borracha`, `bola`, `afiada`) | `data/parts/tips/` | 1 arquivo |
| ponta de forma nova | `src/sim/tips/` | modelo + 1 linha em `tips/index.ts` + `FormaPonta` em `sim/bey-spec.ts` (contrato) + enum `forma` em `content/esquemas.ts` + teste |
| estádio novo | `data/estadios/` | grade: arquivo + mapa de altura gerado (hoje `pipeline:estadio` só gera o do BB-10); laboratório: `lab-<id>.ts` paramétrico |
| golpe manual (Investida, Bloqueio, Desvio), barra ou CPU | `data/controles.ts` (números, com `data/tuning/controles.ts`); golpe novo: `src/game/golpes.ts` + `NomeGolpe` em `sim/comandos.ts` + a janela em `regras/arcade-golpes.ts` <!-- claude---(controles-manuais) --> | 1 linha; golpe novo: o game e o contrato do comando |
| regra de pontuação | `data/regras.ts`; regra nova em `src/game/` | números: 1 linha; regra nova: `Regras` + `resultadoDaRodada` |
| calibrar em lote | `npm run medir -- calibrar` | grava `data/tuning/calibracao.ts` |
| contato novo (bey × bey, parede) | `src/sim/` | 1 arquivo + a coleta em `contatos-passo.ts` <!-- claude---(plano-fisica-v1) --> |
| tipo de dado novo | `src/content/` | `tipos.ts` + `esquemas.ts` + rota em `carregar.ts` + entrada em `parametros.ts` (catálogo) |
| ferramenta nova | `src/tools/<nome>/` | pasta própria + linha no `package.json` |
| pasta nova em `src/` | `tests/arquitetura/fronteiras.ts` | 1 regra na tabela (e aqui) |

Mexeu em número que muda a física, ou no que o sim calcula: `npm run replays:regerar` e commite junto. Mexeu em `data/`: `npm run catalogo`.

Cada pasta tem um `LEIA-ME.md` com o que faz, do que depende, os botões e como estender: `src/core/`, `src/sim/`, `src/sim/tips/`, `src/content/`,
`src/game/`, `data/`, `data/tuning/`, `pipeline/`, `oraculo/`, `tests/`, `src/tools/` (e `diag/`, `painel/`, `visao/`, `visao/vfx/`).

<!-- claude---(faxina) -->
## O que entrou em 04-10-2026

- **Golpes manuais (modo Arcade):** Investida, Bloqueio e Desvio com barra de energia e um golpe por vez; 1P em **Z / X / D**, 2P em **Num 1/2/3**
  (ou vírgula / ponto / barra). A CPU do 2P joga com **Y** (`?cpu=0|1p|2p|ambos`). Números em `data/controles.ts` e `data/tuning/controles.ts`;
  lógica em `src/game/` (`LEIA-ME.md` de lá). Função nova entra desligada: o padrão liga só a Investida.
- **Painel F (tecla F):** "Golpes · em teste", um interruptor por golpe e pela CPU (`src/tools/visao/golpes-em-teste.ts`). Vale por cima do
  `ligado` do tuning, relança a rodada com a mesma semente e fica no `localStorage`. Não vale no replay. A janela J (`src/tools/painel-arcade/`)
  tem a seção Em teste, e o que mexeu por último ganha.
- **Looks da tecla V:** o padrão é a direção D "impacto (arena)"; V vai de D para A (anime limpo), B (transmissão realista), C (grafismo de
  transmissão), M "Metal sob pressão", CMF "Corte Metal Fight", FP "Faísca e Poeira" e depois os 3 looks antigos (ordem de `DIRECOES` em
  `src/tools/visao/vfx/direcoes/index.ts`; `src/tools/visao/vfx/LEIA-ME.md`). <!-- claude---(faxina) os 3 looks novos, corrigido pelo Claude principal -->
- **Salvar no app desktop:** o Salvar do F1 e da janela J grava em `D:\beyblade\app\dados\ajustes-salvos.json` (sobrevive a recompilar o exe), vale
  ao abrir, e o F1 tem "Voltar ao padrão do jogo". `npm run ajustes:importar [arquivo]` leva os salvos para `data/tuning/` (detalhes em `electron/LEIA-ME.md`).

<!-- claude---(leia-mes) -->
## Determinismo entre Node e navegador

O sim roda nos dois, e o replay precisa dar o mesmo hash. `Math.sin/cos/atan2/...` pode diferir em 1 ulp entre versões do V8, então
`src/sim`, `src/core` e `src/content` não usam transcendental do `Math`: seno, cosseno, arco e hipotenusa vêm de `src/core/trig/` (porte do
fdlibm). O teste `tests/arquitetura/sem-transcendentais.test.ts` barra chamada nova; os 6 replays dão o mesmo hash no Node e no Chrome. <!-- claude---(docs-v1) -->

<!-- claude---(infra-agentes) -->
**Vários agentes:** papéis, regras das trilhas, fila de medição e formato dos relatórios em `docs/agentes/LEIA-ME.md`;
os agentes de projeto ficam em `.claude/agents/`. Antes de todo merge: `npm run portao`.
