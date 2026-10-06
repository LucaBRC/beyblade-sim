<!-- claude---(leia-mes) -->
# content

A ponte entre `data/` (o que o autor escreve) e o `sim` (o que a física aceita). Lê `data/`, valida com zod (o erro aponta
`arquivo → campo`) e compila para o `BeySpec`, a tabela de materiais, a `Arena` e o chão. Também lista cada número de `data/`
para o catálogo (`docs/parametros.md`).

## Fronteira

- Importa: `core`, `zod` e, do `sim`, só os contratos `bey-spec.ts`, `materiais.ts`, `arena.ts` e, de `src/regras/`, o contrato `arcade.ts` (tipos de atributos e regras arcade; `compilar-arcade.ts` também usa `perdaPassiva` e `SEM_ARCADE`). <!-- claude---(fronteiras-docs) --> Quem decide é `tests/arquitetura/fronteiras.ts`.
- `data/` só importa daqui `autoria.ts` e `formatos-gerados.ts`. O `pipeline/` só importa `formatos-gerados.ts`.
- Nunca toca em disco: no Node os módulos de `data/` chegam por `src/tools/node/carregar-dados.ts`; no navegador, por
  `dados-navegador.ts` (`import.meta.glob`). Os dois chamam `validarModulos` (`carregar.ts`).

## O que compila

| Função | Arquivo | Produz |
|---|---|---|
| `compilarBey` | `compilar-bey.ts` | `BeySpec`: pilha das 5 peças por assento (`pilha-bey.ts`, `src/core/pilha-do-bey.ts`), massa, I1, I3, `l`, contorno empilhado (`contorno-bey.ts`, `contorno-peca.ts`), ponta, arrasto do ar (`arrasto-ar.ts`) |
| `compilarMateriais` | `compilar-materiais.ts` | `TabelaMateriais` (6 pares); com `contatoMacio.ligado`, põe `macio` nos pares com borracha (`comMacio`) |
| `compilarEstadio` | `compilar-estadio.ts` | grade de alturas em metros, com a escala e a crista em ressalto (`crista.ts`) |
| `compilarArena` | `compilar-arena.ts` | `Arena`: raio de fora e saídas medidos no anel do meio da parede, achado no próprio mapa (`medir-parede.ts`, sem raio fixo), mais o contato do estádio |
| `compilarEstadioLab` | `compilar-lab.ts` | `LaboratorioCompilado`: parâmetros do chão e da parede (JSON) e a `Arena` do laboratório |
| `compilarLancador` | `compilar-lancador.ts` | giro máximo e força do puxão (`data/arcade.ts`) |
| `arcadeDoPreset` | `presets-arcade.ts` | <!-- claude---(preset-realista) --> um preset de `data/presets-arcade.ts` (o Realista): o tuning do preset por cima, os grupos que ele desliga fora, e o `compilarArcade`; só a batalha chama |
| `compilarArcade`, `comArcade` | `compilar-arcade.ts` | <!-- claude---(arcade-choque) --> regras da batalha (`data/arcade.ts`: força do choque, escala do ar); só a batalha chama |
| `montarCombo`, `validarEncaixe` | `oficina-combo.ts`, `oficina-encaixe.ts` | <!-- claude---(oficina-logica) --> Oficina de combos (só a lógica, ninguém chama ainda): monta um combo de peças de beys diferentes e o compila por `compilarBey` numa cópia de `Dados`; `{ ok, spec, resumo, atributos, avisos }` ou `{ ok: false, erros }` legíveis. Fundo 4D × track e peça que não existe são erro; 4D × roda comum e Hybrid × clear wheel comum são aviso (`sistemaEstrito` os promove a erro). Combo = bey de fábrica sai bit a bit igual; hR sem bey de referência é estimado (faixa). <!-- claude---(oficina-soltas) --> Roda sem bey de fábrica monta: sentido do `giro` opcional da `MetalWheel` (padrão `direita`; bey de fábrica manda quando existe), altura pela pilha (folga ponta × track); fundo 4D sem bey de referência recusa |
| `listarParametros` | `parametros.ts` | o catálogo: chave, valor efetivo, unidade, faixa, fonte, arquivo <!-- claude---(a1-colunas) -->; `unidadeDe` está em `parametros-unidades.ts` e `efetivosDasCompilacoes` em `parametros-efetivos.ts` |
| `perfilAtivoDe`, `comPerfil` | `perfis.ts` | <!-- claude---(ajustes) --> o perfil ativo (`data/tuning/perfis/`) e o tuning com ele por cima; só a batalha usa |

As regras (`data/regras.ts`) não se compilam: `Dados.regras` já é o formato do `game`.

## Os botões

- **Faixa, tuning e `resolver`.** Todo valor estimado é uma `faixa(min, max)`. `resolver(valor, chave, tuning)` (`carregar.ts`)
  devolve o valor de `data/tuning/` para aquela chave, ou o meio da faixa se não houver. Tuning fora da faixa **lança erro**
  (`tuning '<chave>' = x fora da faixa [min, max]`). Medida (`mm`, `g`, `num`) não tem faixa e não recebe tuning.
  As chaves e a unidade humana de cada uma estão em [`docs/parametros.md`](../../docs/parametros.md), coluna "Chave".
- **Botões de jogo:** `data/arcade.ts` (lançador; choque e giro, só na batalha) e os `design` listados no catálogo. Veja `data/LEIA-ME.md`.
- **Constantes da compilação** (mudam o resultado de todo estádio ou bey, então pedem `npm run replays:regerar`):

| Constante | Arquivo | Valor |
|---|---|---|
| `FATIA_DO_BEY` | `contorno-bey.ts` | 1 mm (fatia do contorno de colisão) |
| `AMOSTRAS_CILINDRO` | `contorno-cilindro.ts` | 64 (contorno de cilindro, onde falta o medido) |
| `TOLERANCIA_BORRACHA` | `contorno-peca.ts` | 0,05 mm |
| `AMOSTRAS_ANEL` | `compilar-arena.ts` | 720 (anel que acha as saídas) |
| `FRACAO_DA_PAREDE`, `AMOSTRAS_VOLTA`, `PASSO_RADIAL` | `medir-parede.ts` | 0,5, 720, 0,25 célula |
| `DECLIVE_TIGELA` | `crista.ts` | 0,28 (acopla as faixas da crista; ver a validação) |
| `RHO_AR`, `NU_AR` | `arrasto-ar.ts` | 1,204 kg/m³, 1,516e-5 m²/s |

- **A crista do BB-10** tem faixas acopladas: certas combinações de `altura`, `flancoDentro` e `flancoFora` dão vale ou parede e a
  compilação recusa com erro claro (`validarRessalto`). Ao mexer, rode o painel F1 com **R** antes de salvar.

## Como estender

- **Tipo de dado novo** (ex.: uma categoria nova de peça): tipo em `tipos.ts` + esquema em `esquemas.ts` + rota em `ROTAS`
  de `rotas-dados.ts` (e um mapa em `Dados`, em `carregar.ts`). <!-- claude---(a1-colunas) --> `data/**/_<assunto>.ts` é pedaço de um dado grande:
  o carregador o ignora (`PARCIAL_DE_DADO`). Se tiver números, **o catálogo é escrito à mão**: `listarParametros` em
  `parametros.ts` percorre cada tipo, então ele precisa de uma entrada lá. O teste `tests/content/catalogo.test.ts` falha se uma chave
  que a compilação resolve não estiver no catálogo, ou se `docs/parametros.md` não for o que `npm run catalogo` gera.
- **Parâmetro novo num tipo que já existe:** campo no tipo + no esquema (zod estrito: campo desconhecido é erro) + `resolver` na compilação com
  a chave `bloco.id.campo` + uma linha em `listarParametros` + `npm run catalogo`.
- **Estádio de laboratório novo:** `data/estadios/lab-<id>.ts` (a rota `lab-*` vem antes da geral). O esquema (`esquema-lab.ts`) já recusa
  geometria impossível (disco entre zero e a concordância, crista fora do piso, bloco mais baixo que a parede ou dentro de uma abertura).
- **Ponta de forma nova:** o enum `forma` de `esquemas.ts` (linha do `z.enum`) precisa da forma nova, junto com `FormaPonta` em `bey-spec.ts`
  (contrato) e o modelo em `src/sim/tips/`.
- Erro de dado sempre sai como `arquivo → campo: mensagem` em `Dados.erros`; peça sem geometria, bey sem peça e estádio sem alturas saem do mapa com erro.

<!-- claude---(docs-v1) -->
## Determinismo

O `content` roda no Node e no navegador. O replay do BB-10 grava só os ids (`beys`, `estadio`) e **compila de novo em cada motor**
(`src/tools/replay.ts`), então a compilação entra no estado do sim. Por isso o content também usa só `src/core/trig/` (anel das
saídas em `compilar-arena.ts`, varredura da parede em `medir-parede.ts`, raio da crista em `compilar-estadio.ts`, setores e
inclinações em `compilar-lab.ts`), desde o merge `358dcc9`; o teste `tests/arquitetura/sem-transcendentais.test.ts` barra `Math` transcendental.
Fora da regra, de propósito: `Math.PI` (em `autoria.ts`, `esquema-lab.ts` e outros), `%`, `abs`, `sqrt`, `min`, `max`, `round` e `** 2`.
