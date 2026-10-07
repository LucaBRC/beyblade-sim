<!-- claude---(infra-agentes) -->
# Trabalho com vários agentes

Este repositório é tocado por um Claude principal (coordena, decide a física, faz o merge) e por
agentes de projeto (`.claude/agents/`). **Este arquivo é a fonte da verdade técnica dos agentes.** O
estado e as decisões do projeto ficam no vault do dono, que os agentes **não leem nem escrevem**. O que um
agente precisar saber de lá vem no briefing.

## Papéis

| Agente | Faz | Não faz |
|---|---|---|
| `implementador` | uma trilha numa worktree própria: TDD, commits, replays regerados | merge, mexer no master, rodar medida pesada fora da fila |
| `revisor` | lê o diff de uma trilha e devolve um veredito por item | editar arquivo |
| `medidor` | roda as medidas pesadas pela fila e devolve antes × depois com carimbo | mexer em código ou teste |
| Claude principal | coordena quem mexe em que arquivo, decide a física, faz o merge, escreve o vault | — |

Em diff de física crítica (solver, contato, ponta), o Claude principal pede também uma segunda opinião
de outra família de modelo (Codex). Dois modelos iguais erram parecido. <!-- claude---(melhorias-swarm) -->
- **Sem o Codex** (cota): o Claude principal leva o diff ao Antigravity (Gemini), só lendo, com a mesma disciplina
  (veredito por item, evidência com linha). Se ele não puder ler o repo, fica como pendência no relatório de merge.
- **Família no cabeçalho:** toda crítica diz quem a fez, por exemplo `família: Claude (fallback; Codex sem cota)`.
- **Crítico e revisor falam só com o Claude principal**, nunca direto com o agente que fez a trilha.
- **Impasse:** se o Claude principal e um crítico não concordam, o outro crítico (Lâmina ↔ Crivo) desempata. Se ainda
  ficar estranho, o Claude principal abre um Astra (Codex, esforço high, permissão total) só para responder aquela
  dúvida e o encerra assim que o impasse se resolve.

### Nomes no Maestri (canônicos)

| Nome | Papel | Modelo | Pode tocar |
|---|---|---|---|
| Claude Code | maestro: coordena, portão, merge, vault | Opus | master |
| Forja | implementador de conteúdo (beys, peças, levas) | Sonnet | `wt/<trilha>`: data, pipeline, testes de conteúdo |
| Vitral | implementador de telas | Sonnet | `wt/<trilha>`: src/tools, visao, painel-arcade |
| Pêndulo | implementador de física e diagnóstico | Sonnet | `wt/<trilha>`: src/sim, src/regras, diag |
| Lâmina | Crítico: critica toda entrega e escolha antes do merge | Opus | `rascunhos/relatorios`, cópia própria `wt/rev` |
| Crivo | Crítico (o segundo; divide as trilhas com a Lâmina) | Opus | `rascunhos/relatorios`, cópia própria `wt/rev` |
| Lupa | Revisor (segunda opinião; família no cabeçalho) | Opus (fallback do Codex) | `rascunhos/relatorios` |
| Bússola | Balanceador Arcade (desenha e implementa o v4) | Opus | `wt/atributos-v4` |
| Cinzel | Designer 3D (Blender) | Opus | `D:\beyblade\acervo\modelagem` |
| Farol | Pesquisa e navegador | Gemini | `rascunhos/` |

## Regras de toda trilha

1. **Só na sua worktree** (`D:\beyblade\wt\<trilha>`, branch `trilha/<trilha>`). Nunca em `D:\beyblade\sim`
   (master), em outra worktree ou em `D:\Obsidian_claude` (o vault). Crie ou encerre com
   `npm run trilha -- nova <nome>` / `npm run trilha -- fim <nome>` (só o Claude principal).
   O `node_modules` é junction para o do master: nunca apague o conteúdo dele.
2. **Só os arquivos que o briefing lista.** Precisa de outro? Diga no relatório e pare: outra trilha pode
   estar nele (aconteceu: duas trilhas no `src/sim/impulsos.ts`).
3. **Nunca afrouxe tolerância** de teste existente. Portão analítico (`tests/sim`: fluxo-livre, contato,
   giroscópio, colisão, arena) falhou: pare e reporte. Comportamento de fidelidade (`tests/fidelidade`)
   é previsão, nunca alvo: não ajuste dado nem física para ele passar.
4. **Arquivos ≤ 200 linhas e linhas ≤ 160 colunas** (os testes de fronteiras e de colunas barram; regra e isenção em
   `tests/arquitetura/colunas.ts`) e as fronteiras entre blocos do `LEIA-ME.md`
   da raiz. Marque todo trecho mexido com `// claude---(<assunto>)`. Identificadores em português.
5. **TDD e commit cedo.** Na sua branch, commit `wip(<trilha>): …` sem rodar teste é permitido (o trabalho não fica
   fora do git numa queda de luz). **O commit que pede revisão** precisa de tsc limpo e dos testes dos arquivos
   tocados verdes, por **`npm run testar -- <arquivos>`** (tsc + vitest `--maxWorkers=2` nos arquivos dados) ou por
   `npm run portao -- --rapido`; o relatório cita esse hash. Os dois pegam **1 slot de teste** na trava
   (`src/tools/fila/slot.ts`): no máximo 2 slots na máquina (o maestro pode subir a 3 com `BEY_SLOTS`; você não mexe). Primeiro
   o slot, depois a RAM livre ≥ 3000 MB, **com o slot na mão**; o teto de 30 min (slot e RAM juntos) **solta tudo, reprova e
   sai** sem rodar (a pausa geral é o portão do maestro pegando todos os slots). **Proibido `npx vitest` e
   `npx tsc` direto**: passam por fora da trava (o `vite.config.ts` já limita `maxWorkers: 2`). Teste editado, mesmo num `wip`,
   só com motivo de comportamento. `npm test` e o portão inteiro são só do Claude principal. Mensagem terminando em
   `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`. Sem push. <!-- claude---(melhorias-swarm) -->
6. **Replays:** mudou a física de propósito → `npm run replays:regerar` e commit junto. No merge, conflito
   em `tests/replays/*.json` se resolve regerando no master, nunca à mão.
7. **Determinismo Node × navegador:** em `src/sim`, `src/core` e `src/content`, nenhuma transcendental do `Math` (`sin`, `cos`,
   `atan2`, `hypot`, `pow`, `exp`...) nem `**` não inteiro: use `src/core/trig/` (o teste `tests/arquitetura/sem-transcendentais.test.ts` barra).
   O resultado do `Math` pode diferir entre motores de JS e quebrar o replay no navegador. <!-- claude---(docs-v1) -->
8. **Teto:** nenhum comando acima de 600 s; no máximo 2 tentativas por abordagem. Nada de download sem
   o briefing autorizar.
9. **Bey novo: diferença minúscula arredonda para a física do jogo, não barra o bey** (regra do dono, 03-10-2026).
   Exemplos do que já aconteceu:
   - centroide de track 0,9 mm fora do eixo (o sim trata o bey como corpo de revolução);
   - peça de aço com plástico que o teste de massa não previa;
   - malha 0,06 mm abaixo do piso;
   - massa 0,1 g acima de um teto de sanidade.
   Arredonde para o que o modelo do jogo representa e siga com o bey. Três condições:
   - (a) a exceção é **só daquela peça**, nunca um teto geral afrouxado (a regra 3 continua);
   - (b) o comentário diz `aproximação:` com o valor medido, o arredondado e por que o sim não enxerga a diferença;
   - (c) o relatório lista cada arredondamento.
   Diferença que muda o comportamento do bey (borracha × plástico, a forma da ponta, uma massa errada em gramas)
   não é minúscula: pesquise e modele. Na dúvida, arredonde e reporte. <!-- claude---(regra-arredondar) -->
10. **"Pronta" só contra a ponta do master:** merge seco numa cópia, sem conflito, e o hash do master no relatório.
    Trilha que nasce de outra declara de quem depende e herda o veredito dela (um REPROVA aberto na base vale
    para as duas).
11. **Mensagem que falha:** gravou o relatório em `rascunhos/relatorios/` → `maestri ask "Claude Code"` uma vez; deu
    erro, mais uma; depois pare. O arquivo é a entrega.

## Medir

- **Medida pesada só pela fila:** `npm run medir -- <script> [args]` (fidelidade, bench, calibrar,
  oráculo). A fila é comum a todas as worktrees: uma medida pesada por vez na máquina (com 9 agentes
  medindo junto, teste estourava o tempo). Durante o trabalho, rode só os testes focados.
- **Carimbo:** toda medida começa com o commit (`abc1234`, ou `abc1234*` se havia mudança sem commit).
  Relatório sem carimbo ou de outro commit não vale (um diagnóstico já foi enganado por um relatório
  gerado antes da correção).
- **`npm run portao`:** tsc + vitest (fronteiras, portões, replays) + vazão. Verde ou vermelho, grava
  `.portao/ultimo.json`. Quem roda é o Claude principal, antes de todo merge, com os agentes sem testar: ele pega **todos os slots
  de teste (os 3 cadeados, qualquer que seja o `BEY_SLOTS` do ambiente dele) e o cadeado da medição** (a pausa geral, automática: os `testar` e `--rapido` dos agentes esperam, e nenhum entra na
  frente dele enquanto ele espera a RAM) e roda com **4 workers** por padrão (`--workers N` manda; o padrão do vitest aqui é 2).
  O `app:pacote` pega a mesma coisa. O piso de RAM é o mesmo, 3000 MB, conferido **depois** de ter todos os slots; o portão grava
  a RAM livre mínima da rodada em `.portao/ultimo.json` (`ramMinMB`) para calibrar esse piso.
  A vazão (piso 10 mil ticks/s de CPU) só avisa,
  porque cai pela metade com a máquina carregada; o medidor a faz valer com
  `npm run medir -- portao -- --vazao-estrita`, com a máquina parada.
<!-- claude---(testes-camadas) -->
  **Camadas:** `npm run portao -- --rapido` (L0, alvo ≤ 3 min: tsc + arquitetura + uma fumaça fixa (as invariantes de energia de `tests/sim`, o dono de cada um dos 3 bugs de física da
  semana (`crista-segura`, `choque-geometrico`, `hash-mesa-fila`) e 2 replays curtos, `src/tools/portao/camadas.ts`) + os testes que o seu diff toca (até 20 arquivos;
  acima disso, só a fumaça, com aviso, e `--todos-tocados` roda todos), sem pesados; **é o único comando de portão do agente, na worktree**, a cada mudança;
  `--workers 2` quando outros testam junto; o `tests/sim` e os replays inteiros são do L1; **verde parcial não é "passou"**: quando o L0 deixa testes para o L1 a
  última linha diz `portão rapido VERDE (parcial: N arquivos de teste tocados ficaram para o L1)`, e é assim que o relatório a cita); `npm run portao -- --explicar` (só imprime a decisão do gatilho dos
  pesados, sem rodar nada); `npm run portao` (L1, antes de todo merge, **rodado pelo maestro no checkout principal**: o vitest comum inteiro, e a camada pesada
  `*.pesado.test.ts` só se o gatilho pedir: o diff contra o master toca pipeline, geometrias, contornos, public, electron, configs do vite, package.json, dados,
  física, regras, **qualquer arquivo que um `*.pesado.test.ts` importa** (o fecho de imports, `src/tools/portao/fecho.ts`, conferido em
  `tests/tools/portao-fecho.test.ts`) ou o que a pilha lê, ou um glb de `public/modelos` não bate; ele **imprime por que rodou ou pulou**); `npm run portao -- --tudo` (comum +
  pesados). `npm run app:pacote` roda os pesados antes de empacotar. Teste novo que lê o acervo ou leva mais de uns segundos por causa da prova (não da fixture)
  vai para `*.pesado.test.ts`; fixture cara (catálogo, dados) se calcula uma vez por arquivo, não por teste. **Recurso que falta:** o teste pesado que lê o
  acervo ou `public/modelos` usa `describeAssets`/`itAssets` (`tests/pipeline/exige-assets.ts`): sem o recurso ele **pula** (o agente na worktree), mas o portão e o
  pacote rodam os pesados com `PORTAO_EXIGE_ASSETS=1`, e aí a falta **falha** listando o que falta. O agente nunca põe a variável. O que a variável exige é
  o que o `app:pacote` exige (`recursosObrigatorios` em `electron/politica.cjs`: um glb por bey e o manifesto de sons) mais o acervo; o resto de `public/` (os glb
  de peça, que a Oficina troca pelo glb do bey nativo) continua pulando, com o motivo impresso. Sem `public/modelos` (worktree) o portão avisa 'sem public/modelos:
  os pesados exigem o checkout principal' e, se o gatilho mandou rodá-los, marca a etapa como falha sem rodar.

## Relatórios (formato fixo)

- **implementador:** arquivos mexidos (e linhas de ganchos em arquivos compartilhados), testes novos com
  os números, `npm run portao`, o que ficou de fora e por quê, hash dos commits.
- **revisor:** tabela item × veredito (ok / problema / dúvida) × evidência (arquivo:linha ou número). Itens
  fixos: unidades e sinais; determinismo (regra 7); tolerâncias intactas; 200 linhas e marca; fronteiras;
  a física faz sentido (cite a fonte ou a derivação); testes testam o que dizem.
- **medidor:** tabela medida × antes × depois × limite × passa, com o carimbo dos dois lados.
- **crítica:** um arquivo por trilha, `rascunhos/relatorios/critica-<trilha>.md`, com a tabela rodada → hash →
  veredito no topo (o último veredito vale). Família no cabeçalho. Teste e mutação só numa cópia própria
  (`wt/rev`, `git checkout --detach <hash>`, `git status` limpo antes e depois), `--maxWorkers=2`, pelo slot.
- **brief:** o Claude principal grava em `rascunhos/briefs/<trilha>.md` e manda só o caminho. O agente faz `/clear`
  só depois do merge e das pendências da crítica fechadas. <!-- claude---(melhorias-swarm) -->

## Onde ler

- `LEIA-ME.md` da raiz: blocos, contratos, rede de segurança, "como mudar".
- `LEIA-ME.md` de cada pasta (`src/sim/`, `src/sim/tips/`, `src/content/`, `data/`, `pipeline/`, `tests/`).
- `docs/superpowers/specs/*-design.md`: o design aprovado; §7 lista os comportamentos de fidelidade,
  §11 as divergências do 1B.
- `src/sim/LEIA-ME.md`: o modelo físico como está (passo, contatos, impulsos, fatos, comandos).
