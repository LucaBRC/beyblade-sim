<!-- claude---(pilha-assento) -->
# Pilha por assento (Tarefa 5 do plano física v1.0): sub-plano

> **For agentic workers:** REQUIRED SUB-SKILL: superpowers:executing-plans. Passos com checkbox (`- [ ]`).

**Goal:** as 5 peças do bey (ponta, track, roda de metal, clear wheel, face) assentam umas nas outras pela forma real,
em vez da regra fixa de `compilar-bey.ts` (track com o topo em hR, clear wheel centrada no topo da roda, face com o topo
no topo da clear wheel), com a mesma conta no content (física) e no pipeline (`.glb`). A roda continua com o fundo
(yMin) no `alturaDaRoda` que tem fonte.

**Architecture:** `src/core/assento.ts` (perfil por célula de 0,25 mm, erosão de 1 célula, folga mínima) e
`src/core/pilha-do-bey.ts` (`pilhaPorAssento`) já estão no ramo (`e7c75a5`); o perfil já vem gravado nas geometrias
(`69c2504`). Falta ligar: `src/content/pilha-bey.ts` (geometrias de `data/` → pilha, em m), `compilar-bey.ts` e
`contorno-bey.ts` recebendo os deslocamentos, e `pipeline/manifesto-bey.ts` usando a mesma função.

**Arquivos:** `src/content/{pilha-bey,compilar-bey,contorno-bey}.ts`, `src/content/LEIA-ME.md`,
`pipeline/manifesto-bey.ts`, `pipeline/LEIA-ME.md`, testes em `tests/content/{pilha-bey,compilar-bey,contorno-bey}.test.ts`
e `tests/pipeline/modelos-glb.test.ts`, `tests/replays/*.json` regerados. Nada no `src/sim`. `tests/fidelidade/*.ts`
intocados (trava de hash).

## Passos

- [x] **0. Merge do master** (`1a18c73`) no ramo; sem conflito (os replays do ramo estavam sem commit).
- [x] **1. Medida "antes"** no commit do merge (`a882c7f`, árvore limpa): CoM, I1, I3 dos 4 beys; `solo` do Pegasus e
  da L-Drago; `bench` P × L com 10 sementes; fidelidade 1, 7 e 11 (raio médio e fim do giro).
- [x] **2. Testes que falham** (TDD, já escritos no ramo):
  - `tests/content/pilha-bey.test.ts`: as 20 geometrias têm perfil; ponta com o fundo em 0 e roda com o fundo no hR;
    track × roda, roda × clear wheel e (clear wheel ou roda) × face com folga 0 na erosão do assento; a ponta entra no
    track (folga crua < 0) nos 4 beys.
  - `tests/content/compilar-bey.test.ts`: os cilindros sintéticos empilhados encostados (clear wheel com o fundo no topo
    da roda, face com o fundo no topo da clear wheel).
  - `tests/content/contorno-bey.test.ts`: `contornoDoBey` recebe deslocamentos; nos beys reais, o contorno vai do fundo
    do track ao topo da peça mais alta, na pilha nova.
  - `tests/pipeline/modelos-glb.test.ts`: o `dyM` do manifesto é o `pilhaDoBey` do content, peça a peça.
- [x] **3. Implementação** até os testes passarem (`pilha-bey.ts`, ganchos em `compilar-bey.ts` e `contorno-bey.ts`,
  `manifesto-bey.ts` sem a cópia da regra antiga).
- [ ] **4. Conferir contra os STL montados** (`thingiverse-6543894`): altura total (fundo da ponta ao topo da peça mais
  alta) contra a caixa do STL (Storm 25,10; Libra 26,675; Leone 27,155, duvidoso); posição da roda (cubo e borda).
  Relatar o erro por bey; não trocar a referência da roda (decisão do principal).
- [ ] **5. Replays regerados** (`npm run replays:regerar`) e commit junto com o código (regra 6), `npm test` verde.
- [ ] **6. Medida "depois"** no commit do passo 5 (mesmas medidas do passo 1), pela fila.
- [ ] **7. `.glb` regerados** (`npm run pipeline:modelos`, Blender sem janela) e um render de lado por bey (vista
  ortográfica e corte em x = 0) em `D:\beyblade\acervo\mockups-arte\modelos\pilha\`.
- [ ] **8. `npm run portao`** verde e relatório (antes × depois, erro contra STL, desvios).

## Critério de saída

Portão verde; manifesto e content com a mesma pilha (teste); peças encostadas sem flutuar (teste); erro da altura
total contra o STL relatado por bey; física antes × depois com carimbo dos dois lados. Fidelidade é previsão: se
algum comportamento mudar, registrar, nunca ajustar.
