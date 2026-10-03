<!-- claude---(coice-falso) -->
# Coice falso bey × bey (Tarefa 5 do plano física v1.0): sub-plano

> **Rodada 1 encerrada e revertida** (`5eebd2a`, renomeado por engano em `2063ffe` e revertido de fato em `e10f42e`). A normal ⊥ à borda circular de P agiu onde
> devia (P × L: giro do penetrante nos rápidos −1,04 → −0,03 m/s; L × L: jn com P circular 40–46% → 2–3%), mas a
> fração do jn com |giro| > |centros| nos ring-outs < 5 s não caiu (P × L 81% → 83%, L × L 96% → 97%): o jn passa
> para o choque dente × dente, onde o giro na velocidade normal é cinemática real (flanco a ω·r·k/√(1+k²)). Sem
> guarda, a projeção ainda trocava coice horizontal por vertical (P × L, 0,5 s antes da saída: 62% do jn projetado a
> até 60° da vertical, contra 13% no resto). A premissa caiu; a rodada 2 (fim do arquivo) vai atrás da inclinação
> vertical da normal.

> **For agentic workers:** REQUIRED SUB-SKILL: superpowers:executing-plans. Passos com checkbox (`- [ ]`).

**Goal:** o giro de uma borda circular não entra na velocidade normal do contato bey × bey, como já não entra no
chão (`src/sim/contato-roda-chao.ts:69-74`).

**Por quê:** no `diag-saida`, nos ring-outs rápidos de duelo, 72% do impulso normal bey × bey vinha de pontos em que
o giro das bordas pesava mais na velocidade normal que o avanço dos centros (vn0 de −2,6 a −6,4 m/s contra
−0,06 a −2,1 m/s dos centros), e os beys subiam a vy 0,9–2,2 m/s. Uma borda circular girando no próprio eixo não
sai do lugar: na tangência a normal é ⊥ à tangente dela.

**Física:** a amostra é de P (penetrante) e a normal sai da superfície de A (alvo) ali. Se P é circular em volta da
amostra num arco mais largo que o de A (A num flanco, num dente que chega na janela varrida do tick, ou no topo
estreito de um lobo), o contato de verdade é a quina ou a face do lobo de A contra a borda de P: a normal perde a
componente na tangente da borda de P, `eixo_P × r_P`. Senão fica a normal de A (num arco circular de A ela já é ⊥ à
tangente de A). Guarda: se o que sobra da projeção é pequeno, vale a normal própria de P (−`normalNoPonto` de P).

## Arquivos

| Arquivo | O quê |
|---|---|
| `src/sim/borda-circular.ts` (novo) | arco circular em volta de θ (tabela preguiçosa por faixa, se a vazão pedir), o teste "P mais liso que A" e a projeção da normal |
| `src/sim/manifold-beys.ts` | só o import e a chamada no `fatorNormal` (a `f2b-ligar` mexe no mesmo arquivo) |
| `tests/sim/apoio-coice.ts` (novo) | cenas de duas rodas no ar, sem atrito, e a decomposição do vn0 de cada ponto com impulso |
| `tests/sim/coice-falso.test.ts` (novo) | os testes abaixo |
| `tests/replays/*.json` | regerados (a física muda de propósito) |

## Testes (TDD)

1. Duas rodas circulares encostadas, sem avanço (mesmo sentido, opostos, eixos inclinados, alturas e raios
   diferentes): Σjn = 0 e nenhuma ganha velocidade (referência analítica: sem velocidade normal não há impulso).
2. Lobo × roda circular (quina do lobo contra a borda), sem atrito: o giro da roda (+10, +500, −500 rad/s) não muda
   o 1º golpe (tick, Σjn e Δvx a 5%); em todo ponto com impulso `((giro_B·eixo_B) × r_B)·n` < 1e-9 m/s.
3. O mesmo com o lobo só em parte das faixas (perfil com degrau, `dy ≠ 0`): a normal projetada não pode virar
   coice vertical (vy de B depois do golpe igual entre os giros de B).
4. Energia: lobo × roda circular com μ = 0 e e = 0, a energia cinética total depois do golpe não passa da de antes.

Os testes 2 a 4 têm de falhar sem a correção.

## Critério de saída

- Nos ring-outs rápidos (< 5 s) do duelo, a fração do jn bey × bey em pontos com |vn do giro| > |vn dos centros| cai
  abaixo de 20%. **Medida:** `npm run medir -- diag:coice --pares p-l` (e `l-l`), recorte "ring-outs < 5 s". O
  `beys.ts` do `diag-saida` calcula o bey × bey de um ponto só (`contatoEntreBeys`); com o manifold ligado a sombra
  dele não bate com o passo real, então a medida passa para o `diag:coice` (mesma métrica). Junto: vy máx, altura
  máx, ângulos da normal e "no teto de 60°", para a projeção não trocar coice horizontal por vertical.
- Portão 4 (`tests/sim/colisao.test.ts`) intacto; `npm run portao` verde.
- Energia sem ganho (teste 4).

## Vazão

Orçamento −300 ticks/s sobre o master (13 932). Medir com o WIP antes de otimizar:
`npm run medir -- portao --vazao-estrita`. Se passar do orçamento, o plano B é a tabela do arco circular por faixa,
calculada uma vez (WeakMap em `borda-circular.ts`, sem tocar `bey-spec.ts` nem `compilar-bey.ts`).

## Passos

- [ ] linha de base: `diag:coice` P × L e L × L no commit deste plano (sem o WIP)
- [ ] testes 3 e 4 (vermelhos sem a correção); projeção levada para `borda-circular.ts`, com a guarda
- [ ] `npm test` verde; commit (teste e correção juntos)
- [ ] `diag:coice` depois; vazão; se precisar, tabela por faixa
- [ ] duelo P × L, 20 sementes, antes × depois: ring-outs e duração média por
  `node src/tools/diag/saida/duelos.ts storm-pegasus-105rf meteo-l-drago-lw105lf --sementes 20` (pega a fila sozinho)
- [ ] `npm run replays:regerar`, `npm run portao`, commit

---

## Rodada 2: a normal não inclina pelo "raio 0" do vizinho

**Bug:** `src/sim/contorno.ts:97-98`. ∂r/∂y sai de uma diferença central de ±1,5 mm entre faixas; quando não há
faixa na altura (topo ou fundo do contorno) ou ela tem raio 0 naquele ângulo (setor vazio), `raioNaAltura` dá 0 e a
diferença vira (0 − r)/3 mm ≈ ±7: a normal bate no teto de 60° e o choque empurra para cima (ou para baixo). No
P × L (master), "dy no teto" leva 42% do jn·|n_y| (77% no último 0,5 s antes da saída) e "vizinho fora do
contorno" 12% (27%).

**Física:** a amostra de P está sempre dentro de uma faixa de A (`faixaNaAltura`), então o contato é com a face
lateral dessa faixa, e a profundidade é a da radial. A inclinação dessa face é a do perfil onde ele existe: sem
vizinho de um lado, diferença de um lado só, entre a faixa do ponto e a vizinha que existe, dividida pela distância
entre os meios das duas (exata num cone linear); sem vizinho dos dois lados, ∂r/∂y = 0 (face vertical). O canto
(a tampa horizontal) não é representável por uma amostra de profundidade radial; empurrar a 60° por ele é o que
levantava os beys. Com os dois vizinhos, a diferença central fica bit a bit a de hoje, teto de 60° incluído (degrau
real entre faixas é outro assunto, fora desta rodada).

**Arquivos:** `src/sim/contorno.ts` (só `normalNoPonto` e um auxiliar), `tests/sim/contorno.test.ts` (o caso
"quina de baixo do cilindro inclina 60° para baixo" é exatamente o bug e passa a esperar horizontal),
`tests/sim/normal-borda.test.ts` (novo), `tests/replays/*.json` (regerados).

**Testes (falham antes):** cilindro, normal horizontal exata na faixa de cima e na de baixo; cone de dr/dy = −0,5,
inclinação exata no meio (já existe), na faixa de cima e na de baixo (um lado só); cone com a faixa de cima vazia num
setor (raio 0 em parte das amostras): inclinação do cone no setor vazio; degrau com os dois vizinhos continua no teto
(guarda do escopo).

**Critério de saída:** no P × L (`npm run medir -- diag:coice --pares p-l`, 20 sementes), a parcela do jn·|n_y| em
"dy no teto" e "vizinho fora do contorno" cai de forma clara (total e último 0,5 s); vy máx médio e ring-outs antes ×
depois; portão 4 intacto; nenhum teste de energia ganha energia (`manifold-energia`, `colisao`, `fluxo-livre`,
`arena`, `atrito-bloco`); vazão −300 sobre o master, pela fila no fim.

**Registrar (sem consertar):** de onde vêm os 84–100% de jn especulativo no bey × bey.

- [x] testes vermelhos; correção; testes focados verdes; commit (`66102f2`)
- [x] `diag:coice` P × L depois (antes = `58c30b5`)
- [x] `replays:regerar` (o portão fica com o coordenador, no merge)

**Como ficou (decisões do coordenador):** quina × quina dá normal horizontal (sem diferença de um lado só, que media o
degrau de faixas de 1 mm); quina de A com a face de P passando dela dá a normal da face de P, medida para o lado em
que ela segue (`src/sim/normal-contato.ts`); face de A, a central de sempre. As cenas de `bloco.test.ts` e
`moagem.test.ts` dependiam do artefato e foram trocadas (motivo no comentário de cada uma). P × L, 20 sementes:
jn·|n_y| em "vizinho fora do contorno" 12% → 7% (último 0,5 s: 27% → 15%); em "dy no teto" 42% → 44% (77% → 74%:
o teto que sobra é o degrau com as duas vizinhas, medido no `19eb5a0`: 37% do jn·|n_y|, 59% no último 0,5 s; fora do
escopo). Achado: nos pontos com a normal da face de P (5% do jn), 22% do jn sai no teto de 60° (a face de P medida
para o lado de um degrau de P); vy máx médio 0,834 → 0,815 m/s, maior
2,164 → 1,899; altura máx média 51 → 45 mm; ring-outs 7 → 8.
