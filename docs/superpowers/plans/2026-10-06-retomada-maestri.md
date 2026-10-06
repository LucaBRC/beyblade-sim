<!-- claude---(retomada-maestri) -->
# Retomada das trilhas paradas (06-10-2026), no Maestri: plano de execução

> **Para quem executa:** este plano **não** usa `superpowers:subagent-driven-development` nem a ferramenta `Agent`. Regra do dono
> nesta sessão: só os agentes que ele chamou, e só pelo Maestri (`maestri ask`). Cada tarefa diz **quem** faz. Os passos usam
> caixas (`- [ ]`) para acompanhar.

**Objetivo:** levar ao master o trabalho que parou nas worktrees quando a máquina ficou sem RAM (juntar-8, levas metal-a/b/c,
seleção C, janela J, metal-pecas e ponta CS), sem travar o PC de novo.

**Arquitetura:** integração em série. Cada trilha fecha os commits na sua worktree, puxa o master (`git merge master`), roda
só os testes que tocou e é conferida antes do merge. O portão roda só no master, com todo mundo parado. Quase todo o código já
existe; as tarefas são comandos, conflitos previstos e critérios de aceite. Duas trilhas ainda não estão prontas (janela-j e
ponta-cs) e têm brief próprio antes de codar.

**Stack:** TypeScript + Vitest + Three.js, Electron no exe, Python no pipeline do Blender, git worktrees em `D:\beyblade\wt\`.

---

## Papéis (esperando a aprovação do dono)

| Agente (nome no Maestri) | Modelo | Papel | Trilhas |
|---|---|---|---|
| `Claude Code` | Opus 5.5 | **maestro e conferente**: coordena, confere tudo o que um Sonnet entrega, roda o portão, faz os merges e escreve o vault | juntar-8, integração |
| `Claude Code #2` | Sonnet 5.5 high | **implementador de conteúdo** | metal-b → metal-c → metal-a → metal-pecas |
| `sonnet2` | Sonnet 5.5 high | **implementador de telas** | selecao-c → janela-j |
| `Claude Code #3` | Sonnet 5.5 high | **implementador de física e diagnóstico** | ponta-cs |
| `Codex` | GPT-6.1-Sol high | **revisor independente** (outra família), só lê | coice-base, peças de ponta, ponta-cs |
| `Antigravity` | Gemini 3.8 Flash high | **pesquisa e visual**, fora do código do app | combos oficiais na Beywiki, paletas da seleção |

## Regras que valem para toda tarefa

1. **No máximo 2 agentes testando ao mesmo tempo.** O `tsc` conta como teste. Antes de liberar o segundo, o maestro confere a
   RAM:
   ```powershell
   (Get-CimInstance Win32_PerfFormattedData_PerfOS_Memory).AvailableMBytes   # liberar o 2º só com ≥ 4000
   ```
2. **Comando de teste dos agentes** (no lugar do `npm test` cheio da regra 5 do `docs/agentes/LEIA-ME.md`):
   ```bash
   npx tsc --noEmit
   npx vitest run <arquivos de teste tocados> tests/arquitetura --maxWorkers=2
   ```
3. **O portão (`npm run portao`) roda só com o maestro**, sem nenhum outro teste na máquina, uma vez por merge no master.
4. **Agentes não leem nem escrevem no vault.** O que precisarem saber de lá vai no brief.
5. Tudo o mais segue o `docs/agentes/LEIA-ME.md`: só a própria worktree e os arquivos listados no brief, ≤ 200 linhas, ≤ 160
   colunas, marca `// claude---(<assunto>)`, nada de push, tetos de 600 s e 2 tentativas.
7. **Busca barrada:** se uma requisição à web for barrada (403, captcha, Cloudflare), peça ao `Antigravity`, que tem o
   navegador do Google, por `maestri ask "Antigravity"`, e só quando ele estiver ocioso. Quem não está ligado a ele no canvas
   pede ao maestro, que repassa.
8. **Supervisão do Antigravity:** o `Codex` acompanha o trabalho dele, só lendo: `maestri check`, `git status` antes e depois
   em todas as worktrees e conferência de links por amostra. Se o Antigravity sair do que pode, o Codex avisa o maestro e não
   conserta.
6. **Comunicação:** o maestro manda o brief com `maestri ask "<agente>" "<brief>"`. Todo brief termina com: *"Ao terminar,
   responda com `maestri ask \"Claude Code\" \"<relatório no formato do LEIA-ME>\"`."* Se a espera estourar, usar
   `maestri check "<agente>"`. **Nunca reenviar o brief.**

## Estado de partida (conferido no git em 06-10-2026, 15:20)

| Worktree | Base | Commits sobre `13b7b95` | Sem commit |
|---|---|---|---|
| juntar-8 | `13b7b95` | 8 (configs-livres + coice-base, este conferido pelo Opus) | `tests/content/leva-rex-serpent.test.ts` (prazo de 60 s) |
| metal-a | `13b7b95` | 1 (16 beys) | `leva-dump-combos.test.ts`, `leva-rex-serpent.test.ts` |
| metal-b | `13b7b95` | 0 | 13 beys (`tests/ids-metal-b.ts`) + 7 arquivos alterados |
| metal-c | `13b7b95` | 0 | 22 beys (`tests/ids-metal-c.ts`) + 12 arquivos alterados |
| metal-pecas | `13b7b95` | 0 | pontas BS/MB/RB, tracks CH120/DF105/GB145, geometria, contornos, `pipeline/revolucao/` |
| selecao-c | `13b7b95` | 1 (layout C atrás de `arcade.selecao.layoutC`) | `tests/tools/selecao-c-toggle.test.ts` |
| janela-j | `090bdbd` (= juntar-8) | os 8 da juntar-8 | `src/tools/painel-arcade/nova/` (22 arquivos), `entrada.ts`, `vite.config.ts` e mais 3 |
| ponta-cs | `13b7b95` | 0 | `src/tools/diag/ponta-cs/` (`medir.ts`, `variantes.ts`) |

**Conta dos beys:** 16 + 13 + 22 = **51**. O quadro do vault diz 64. Fechar essa diferença faz parte da Tarefa 8.

**Conflitos previstos na integração:**
- `src/core/peca-nativa.ts`, objeto `NATIVAS`: b e c acrescentam no mesmo ponto. Atenção à **chave duplicada** (o `tsc` dá
  TS1117). Na dúvida, fica o nativo de menor número BB.
- `pipeline/blender/paleta.py`, `tests/content/{dados-reais,oficina-combo,atributos-v3}.test.ts` e
  `tests/pipeline/modelos-glb.test.ts`: tocados pela b e pela c.
- `tests/content/leva-dump-combos.test.ts`: tocado pela a e pela c.
- `tests/content/catalogo.test.ts`, `tests/content/pecas-sem-bey.ts`, `docs/parametros.md`: tocados pela c e pela pecas; a
  juntar-8 também mexeu no teste do catálogo.
- `vite.config.ts`: tocado pela janela-j.
- `tests/replays/*.json`: conflito aqui se resolve com `npm run replays:regerar` no master, nunca à mão.

**Assets fora do git:** `public/modelos/` está no `.gitignore` (`git check-ignore` confirma). Os `.glb` dos beys novos existem
nas worktrees (16/16, 13/13, 22/22) e **não vêm com o merge**. Copiar para o master depois de cada merge (Tarefa 9).

---

## Fase 1: juntar-8 (maestro, sozinho na máquina)

### Tarefa 0: aprovação e registro

- [ ] **Passo 1:** o dono aprova os papéis (ou troca algum).
- [ ] **Passo 2:** o maestro registra os papéis em `claude/beyblade/design/trabalho-multiagente` (vault, pelo MCP) e põe uma linha no
  quadro.

### Tarefa 1: o prazo de 60 s no `leva-rex-serpent`

Nas duas worktrees (juntar-8 e metal-a), o mesmo remendo está sem commit: `beforeAll(..., 60_000)`. Vão entrar uns 50 beys,
e o `beforeAll` carrega todos os dados. Medir antes de decidir.

- [ ] **Passo 1:** confirmar que nenhum agente está testando (`maestri check` em cada um) e que há RAM ≥ 6000 MB livres.
- [ ] **Passo 2:** medir com a máquina livre:
  ```bash
  cd /d/beyblade/wt/juntar-8 && git stash push tests/content/leva-rex-serpent.test.ts
  npx vitest run tests/content/leva-rex-serpent.test.ts --maxWorkers=1 --reporter=verbose
  ```
  Ler a duração do arquivo (linha `✓ tests/content/leva-rex-serpent.test.ts (N tests) XXXX ms`).
- [ ] **Passo 3:** decidir:
  - **< 5 s:** descartar o remendo nas duas worktrees: `git stash drop` na juntar-8 e
    `git -C /d/beyblade/wt/metal-a checkout -- tests/content/leva-rex-serpent.test.ts`.
  - **≥ 5 s:** `git stash pop`. Commitar o prazo **só na juntar-8**, com o número medido no comentário. Na metal-a, descartar com
    `checkout --`; o prazo chega pelo merge do master.
    ```bash
    git add tests/content/leva-rex-serpent.test.ts
    git commit -m "test(juntar-8): prazo do beforeAll da leva Rex/Serpent em 60 s (carregar os dados mediu X s com a máquina livre)

    Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
    ```

### Tarefa 2: portão da juntar-8

- [ ] **Passo 1:** os 5 agentes ociosos (`maestri check`) e RAM ≥ 6000 MB.
- [ ] **Passo 2:** `cd /d/beyblade/wt/juntar-8 && npm run portao` (~13 min, em segundo plano).
  Esperado: `ok tsc`, `ok vitest`, vazão só como aviso; `.portao/ultimo.json` com `"ok": true`.
- [ ] **Passo 3:** se ficar vermelho, rodar sozinho cada arquivo que falhou
  (`npx vitest run <arquivo> --maxWorkers=1`). Se passa sozinho, a falha foi carga: rodar o portão uma 2ª vez e parar aí (teto
  de 2). Se falha sozinho, é defeito: `superpowers:systematic-debugging`.

**Em paralelo com o portão, só leitura, sem teste e sem commit:**
- `Claude Code #2`: lê metal-b e metal-c e devolve, por worktree, a lista dos arquivos a commitar, os testes que tocam e qualquer
  `aproximação:` que encontrar.
- `Antigravity`: confere na Beywiki os 51 combos (lista dos ids nos `tests/ids-metal-*.ts` e no commit `4f78960`). Para cada um:
  o combo oficial existe? Qual o código BB e o tipo (ATK/DEF/STA/BAL)? Qual o giro? Grava em
  `D:\beyblade\rascunhos\pesquisa-combos-metal.md`, uma linha por bey, com o link da fonte.

### Tarefa 3: juntar-8 no master

- [ ] **Passo 1:** a decisão "Oficina ligada por padrão" (`6b3cd98`) é do dono, segundo o quadro e
  `telas-e-configuracoes`. Nada a fazer: só confirmar que a nota diz isso.
- [ ] **Passo 2:**
  ```bash
  cd /d/beyblade/sim && git merge --no-ff trilha/juntar-8 -m "merge: trilha juntar-8 (configs livres + coice base; portao verde <hash>, <N> testes, <V> ticks/s)

  Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
  git push
  ```
  O master não mudou desde `13b7b95`, então a árvore do merge é a mesma que passou no portão: não rodar de novo.
- [ ] **Passo 3: exe.** Só com o app fechado (perguntar ao dono). Conferir em `electron/comandos.mjs` e na config do builder
  para onde vai o pacote (o exe atual é `D:\beyblade\app-choque-novo`). Depois:
  `npm run app:pacote && npm run app:prova` → esperado: prova OK.
- [ ] **Passo 4:** vault: quadro (master novo, juntar-8 fechada), diário, uma linha no HANDOFF.
- [ ] **Passo 5:** `Codex`, só leitura: revisar `git diff 13b7b95..trilha/juntar-8 -- src/regras src/sim` (o coice base),
  devolvendo a tabela de veredito do LEIA-ME (unidades, determinismo, hash, tolerâncias).

---

## Fase 2: beys metal (`Claude Code #2` implementa, maestro confere, Antigravity pesquisa)

### Tarefa 4: fechar a metal-b

**Arquivos:** os 13 `data/beys/*.ts` de `tests/ids-metal-b.ts`, `tests/ids-metal-b.ts`, `pipeline/blender/paleta_metal_b.py`,
`pipeline/blender/paleta.py`, `src/core/peca-nativa.ts`, `src/tools/calibrar/alvos-pontas.ts`,
`tests/content/{atributos-v3,dados-reais,oficina-combo}.test.ts`, `tests/pipeline/modelos-glb.test.ts`.

- [ ] **Passo 1:** testes focados, com a regra 2:
  ```bash
  cd /d/beyblade/wt/metal-b
  npx tsc --noEmit
  npx vitest run tests/content/atributos-v3.test.ts tests/content/dados-reais.test.ts tests/content/oficina-combo.test.ts \
    tests/pipeline/modelos-glb.test.ts tests/arquitetura --maxWorkers=2
  ```
  Esperado: tudo verde. Se algo falhar, consertar na própria trilha. Tolerância nunca afrouxa (regra 3 do LEIA-ME).
- [ ] **Passo 2:** commit:
  ```bash
  git add data/beys tests/ids-metal-b.ts pipeline/blender/paleta_metal_b.py pipeline/blender/paleta.py src/core/peca-nativa.ts \
    src/tools/calibrar/alvos-pontas.ts tests/content tests/pipeline/modelos-glb.test.ts
  git commit -m "feat(metal-b): 13 beys oficiais com pecas ja no jogo (11 de producao + 2 LE)

  Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
  ```
- [ ] **Passo 3:** relatório ao maestro: arquivos, testes com números, cada `aproximação:` e o hash.

### Tarefa 5: fechar a metal-c

O mesmo da Tarefa 4, na `D:\beyblade\wt\metal-c`. Arquivos: os 22 `data/beys/*.ts` de `tests/ids-metal-c.ts`,
`tests/ids-metal-c.ts`, `pipeline/blender/{paleta_metal_c,paleta,emblema}.py`, `src/core/peca-nativa.ts`, `docs/parametros.md`,
`tests/content/{atributos-v3,catalogo,dados-reais,leva-dump-combos,oficina-combo}.test.ts`, `tests/content/pecas-sem-bey.ts`,
`tests/pipeline/{modelos-glb,pecas-glb}.test.ts`.

- [ ] **Passo 1:**
  ```bash
  cd /d/beyblade/wt/metal-c
  npx tsc --noEmit
  npx vitest run tests/content/atributos-v3.test.ts tests/content/catalogo.test.ts tests/content/dados-reais.test.ts \
    tests/content/leva-dump-combos.test.ts tests/content/oficina-combo.test.ts tests/pipeline/modelos-glb.test.ts \
    tests/pipeline/pecas-glb.test.ts tests/arquitetura --maxWorkers=2
  ```
- [ ] **Passo 2:** commit `feat(metal-c): 22 beys oficiais com pecas ja no jogo`, com os arquivos acima e a mesma linha
  Co-Authored-By.
- [ ] **Passo 3:** relatório.

### Tarefa 6: fechar a metal-a

- [ ] **Passo 1:** o `leva-rex-serpent.test.ts` já foi resolvido na Tarefa 1. Sobra o `leva-dump-combos.test.ts`: ler o diff
  (`git diff tests/content/leva-dump-combos.test.ts`) e dizer por que ele mudou.
- [ ] **Passo 2:**
  `npx tsc --noEmit && npx vitest run tests/content/leva-dump-combos.test.ts tests/content/dados-reais.test.ts tests/arquitetura --maxWorkers=2`
- [ ] **Passo 3:** commit `test(metal-a): leva-dump-combos acompanha os 16 beys`, com a linha Co-Authored-By.

**Slots:** as Tarefas 4 e 5 podem rodar juntas só se a RAM permitir (regra 1). A Tarefa 6 é curta e entra no slot que abrir
primeiro.

### Tarefa 7: Antigravity, pesquisa dos combos

Já disparada na Fase 1. Se não chegou, cobrar com `maestri check "Antigravity"`. Saída:
`D:\beyblade\rascunhos\pesquisa-combos-metal.md`.

### Tarefa 8: conferência do Opus (maestro)

- [ ] **Passo 1:** cruzar os 51 beys com a pesquisa: combo oficial, tipo, giro e código BB. Bey fora do combo oficial volta para
  o #2 com a correção.
- [ ] **Passo 2:** ler cada `aproximação:` (regra 9 do LEIA-ME): exceção só daquela peça, com valor medido e arredondado.
- [ ] **Passo 3:** fechar a conta 51 × 64. Ou o quadro contou beys já existentes, ou faltam 13. Corrigir o quadro com o número
  conferido.
- [ ] **Passo 4:** reprovou → volta ao #2 com as correções (regra "Opus confere o Sonnet").

### Tarefa 9: integração em série (maestro)

Ordem: **metal-a → metal-b → metal-c**, cada uma puxando o master que já tem a anterior.

- [ ] **Passo 1: metal-a.**
  ```bash
  cd /d/beyblade/wt/metal-a && git merge master
  npx tsc --noEmit && npx vitest run tests/content tests/arquitetura --maxWorkers=2
  cd /d/beyblade/sim && git merge --no-ff trilha/metal-a -m "merge: trilha metal-a (16 beys)

  Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
  ```
- [ ] **Passo 2: metal-b.** Mesmo caminho. No conflito do `NATIVAS`, ficar com as duas listas e checar chave duplicada:
  ```bash
  cd /d/beyblade/wt/metal-b && git merge master   # resolver os conflitos listados no início
  grep -oE "'[a-zA-Z]+:[a-z0-9-]+'" src/core/peca-nativa.ts | sort | uniq -d   # esperado: nada
  npx tsc --noEmit && npx vitest run tests/content tests/pipeline/modelos-glb.test.ts tests/arquitetura --maxWorkers=2
  ```
  Depois, o merge no master como no Passo 1.
- [ ] **Passo 3: metal-c.** Igual ao Passo 2, acrescentando `tests/pipeline/pecas-glb.test.ts`.
- [ ] **Passo 4: modelos no master.** Copiar os `.glb` dos 51 beys de cada worktree para o master:
  ```bash
  for w in metal-a metal-b metal-c; do
    for f in $(git -C /d/beyblade/sim diff --name-only --diff-filter=A 13b7b95..master -- data/beys); do
      id=$(basename "$f" .ts); src="/d/beyblade/wt/$w/public/modelos/$id.glb"
      [ -f "$src" ] && cp -n "$src" /d/beyblade/sim/public/modelos/
    done
  done
  cd /d/beyblade/sim && npx vitest run tests/pipeline/modelos-glb.test.ts --maxWorkers=2
  ```
  Esperado: verde. O `.glb` tem de ser a versão `glbNaPilha` (armadilha registrada no quadro). Se o teste reclamar da pilha,
  rodar o `D:\beyblade\rascunhos\instalar-prontos.ts` nos ids novos.
- [ ] **Passo 5:** `npm run catalogo`, depois o **portão no master** (Tarefa 2, Passos 1–3), `git push`, exe (Tarefa 3, Passo 3) e
  vault.

---

## Fase 3: telas (`sonnet2`)

### Tarefa 10: fechar a selecao-c

- [ ] **Passo 1:** `cd /d/beyblade/wt/selecao-c && git merge master`
- [ ] **Passo 2:**
  `npx tsc --noEmit && npx vitest run tests/tools/selecao-c-toggle.test.ts tests/tools tests/arquitetura --maxWorkers=2`
- [ ] **Passo 3:** commit `test(selecao-c): o toggle arcade.selecao.layoutC liga e desliga o layout C`, com a linha
  Co-Authored-By.
- [ ] **Passo 4:** o maestro confere: com o toggle desligado (padrão), a seleção é a de hoje. A paleta C1/C2/C3 é escolha do
  dono e não bloqueia o merge, porque a tela fica desligada. Merge, push e vault.

### Tarefa 11: janela-j (precisa de brief próprio)

Trabalho no meio: a tela nova está em `src/tools/painel-arcade/nova/`, sem commit. Ela nasceu da juntar-8, que a essa altura
já está no master.

- [ ] **Passo 1:** o maestro escreve o brief com o desenho aprovado: J **B + C** com aba **Dev** (o F1 inteiro), copiado de
  `claude/beyblade/design/telas-e-configuracoes`, porque o agente não lê o vault.
- [ ] **Passo 2:** o `sonnet2` lê o que já existe, devolve o que falta e escreve um plano curto (sem codar). O maestro aprova.
- [ ] **Passo 3:** só então implementar, atrás de toggle desligado, com testes focados e commits.
- **Aceite:** com o toggle desligado, a J de hoje fica igual; ligado, a J nova abre com as abas B, C e Dev; `vite.config.ts` só
  ganha a entrada nova; portão verde no master.

---

## Fase 4: peças novas e ponta CS

### Tarefa 12: fechar a metal-pecas (`Claude Code #2`, depois da Fase 2)

- [ ] **Passo 1:**
  ```bash
  cd /d/beyblade/wt/metal-pecas && npx tsc --noEmit
  npx vitest run tests/content/catalogo.test.ts tests/content/dados-reais.test.ts tests/content/pilha-bey.test.ts \
    tests/pipeline/contorno.test.ts tests/pipeline/geometrias.test.ts tests/arquitetura --maxWorkers=2
  # tests/pipeline/massas-metal-pecas.ts é tabela auxiliar (não é .test.ts): conferir quem a importa e incluir esse teste
  ```
- [ ] **Passo 2:** commit `feat(metal-pecas): pontas BS, MB, RB e tracks CH120, DF105, GB145 por revolucao`, com a linha
  Co-Authored-By.
- [ ] **Passo 3:** `git merge master` (conflitos em `catalogo.test.ts`, `pecas-sem-bey.ts`, `docs/parametros.md`), testes de novo.
- [ ] **Passo 4:** o maestro confere massas e geometria; o `Codex` revisa as 3 pontas (são física). Merge.

### Tarefa 13: ponta-cs (`Claude Code #3`, precisa de brief próprio)

Queixa do dono: o Ray Striker "trava no chão". Hipótese no quadro: a CS (`data/parts/tips/cs.ts`) é `afiada` com atrito de
borracha 0,6–1,0 no ápice. No real, o ápice é de plástico e o anel de borracha (r 1,50–2,48 mm, 0,35 mm acima do ápice) só
toca com o bey inclinado ~13°.

- [ ] **Passo 1:** o maestro manda o brief com a hipótese acima. O #3 mede CS × RF × S com a `src/tools/diag/ponta-cs/`, que já
  existe, e confirma ou derruba a causa. **Só diagnóstico, sem mudar a física.** Se a medida for pesada, ela vai pela fila
  (`npm run medir`) ou para a nuvem.
- [ ] **Passo 2:** com a causa confirmada, o #3 propõe a ponta composta atrás de `fisica.pontaCsComposta` (padrão 0).
- [ ] **Passo 3:** implementa com TDD. O Opus e o Codex conferem. Merge com o toggle desligado.
- **Aceite:** com o toggle desligado, hash e replays iguais. Ligado, o Ray Striker se move numa semente que o dono escolher.

---

## Linha do tempo dos slots de teste (no máximo 2)

| Momento | Slot 1 | Slot 2 | Só leitura |
|---|---|---|---|
| Fase 1 | maestro: portão da juntar-8 (sozinho) | — | #2 lê metal-b/c; Antigravity pesquisa |
| Fase 2a | #2: metal-b | #2: metal-c (se houver RAM) ou sonnet2: selecao-c | Codex revisa o coice base |
| Fase 2b | maestro: integração e portão (sozinho) | — | #3 lê a ponta-cs e escreve o plano |
| Fase 3/4 | sonnet2: janela-j | #2: metal-pecas ou #3: ponta-cs | Codex revisa as pontas |

## Fim de cada fase

Master novo, push, exe com a prova OK, e o vault atualizado na hora (quadro, diário, HANDOFF), não no fim.
