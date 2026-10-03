<!-- claude---(disco-chao) -->
# disco-chao, rodada 2: plano de implementação (Tarefa 4 do plano física v1.0)

**Objetivo:** fechar a lista do revisor da rodada 1 (`6a155fc`, `0861128`) sem mudar a física de propósito, e pôr a
ponta plana nova dentro do orçamento de vazão (−2 000 ticks/s sobre o master, 13 932 → piso 11 932).

**Arquitetura:** a busca do fundo do disco (`src/sim/tips/disco-fundo.ts`) e a montagem do contato
(`src/sim/tips/disco.ts`) continuam as mesmas. Muda só a forma de consultar o chão (`amostrarChao`, sem alocar) e a
guarda da normal. A métrica de inclinação `s = (d_máx − d_centro)/a` fica como está; o item 4 só mede e propõe.

**Linha de base:** `42bf1b9` (rodada 1 + merge do master, com os replays e os pins sem manifold refeitos;
`npm test` 502 verdes).

## Arquivos

| Arquivo | O quê |
|---|---|
| `src/sim/tips/disco-fundo.ts` | `amostrarChao` com um objeto de rascunho do módulo em todas as consultas |
| `src/sim/tips/disco.ts` | `amostrarChao` nas duas normais; guarda da normal sem a tangente do giro |
| `src/sim/tips/LEIA-ME.md` | custo e plano B aplicado (se for) |
| `tests/sim/disco-chao-curvo.test.ts` (novo) | fora do plano (tigela e domo esféricos, rampa curva), giro puro, guarda |
| `tests/sim/disco-chao-apoio.ts` | chãos esféricos analíticos (se couber nas 200 linhas; senão, arquivo novo de apoio) |
| `tests/replays/*.json` | só se a amostragem mudar (plano B) |
| este plano | checkboxes marcados no commit de cada passo |

Fora do escopo: `src/sim/chao-grade.ts` (a célula calculada duas vezes já foi resolvida pela trilha perf-chao no
master: `alturaENormal` calcula a célula uma vez) e `tests/fidelidade/*.ts`.

## Passo 1: `amostrarChao` no lugar das closures (item 1)

- [x] Teste: os replays da linha de base continuam verdes **sem regerar** (prova de bits iguais; o contrato
  `alturaENormal` ≡ `altura` + `normal` é do `tests/sim/chao-bits.test.ts`). Os testes do `disco-chao.test.ts`
  continuam verdes (≤ 1e-9 no plano e na rampa, ≤ 1e-6 m contra a referência densa).
- [x] Código: um `AmostraChao` do módulo em `disco-fundo.ts` (`prof`, candidato analítico, normal da bossa) e em
  `disco.ts` (normal no centro e no ponto tocado). Sem `Vec3` novo por consulta.
- [x] Micro-bench de `disco.contato` (6 742 poses de 2 duelos Pegasus × L-Drago), razões intercaladas antes × depois.

## Passo 2: guarda da normal (item 3, `disco.ts:42`)

- [x] Teste que falha: chão sintético cuja normal é quase paralela à tangente do giro (n_y ≈ 1e-170, o quadrado
  vira zero). Hoje sai NaN. Esperado: saída finita, normal unitária.
- [x] Código: se a normal sem a tangente tiver comprimento² abaixo de um limiar, fica a normal do chão sem
  projeção (documentado no comentário).

## Passo 3: testes fora do plano e de giro puro (item 2)

- [x] Tigela esférica (côncava) e domo (convexo) analíticos, raio R: profundidade e ponto em forma fechada.
  Disco nivelado no fundo da tigela: o fundo é a borda inteira, d_máx − d_centro = sagita (R − √(R² − a²)) a
  menos da métrica; no domo, o fundo é o centro. Inclinado: profundidade contra a referência densa (≤ 1e-6 m).
  Não travar `t` como alvo.
- [x] Normal: unitária, perpendicular à tangente do giro no ponto (|n·(u × r)| ≤ 1e-12) e a menos de alguns graus da
  normal do chão ali.
- [x] Giro puro: corpo só com ω ao longo do eixo; a velocidade do ponto de contato ao longo da normal é zero
  (≤ 1e-12 m/s por rad/s) no chão curvo, onde a normal crua do chão dá um valor da ordem de ω·a·(inclinação).
  Girar o corpo em torno do próprio eixo não muda o contato (bits iguais), no chão curvo também.

## Passo 4: sagita da face côncava (item 4: medir e dizer)

Em chão côncavo a sagita empurra t para a borda: num disco nivelado na tigela de raio R,
s = sagita/a ≈ a/(2R) e t = a/(2R·sen θt). Medir, sem mudar a fórmula:
- [x] perfil do BB-10: onde estão os vincos e quanto da diferença d_máx − d_centro é par (curvatura) e quanto é ímpar
  (inclinação, inclusive a incoerência entre a normal e a altura da grade);
- [x] nos ticks de contato do Pegasus solo (sementes 1 e 2, até 12 s): fração com t > 0,1 que vem da parte par,
  Δ médio do raioGiro;
- [x] contrafactual só em memória (script fora do repositório, `MODELOS.flat`/`borracha` trocados): métrica pelo
  antípoda, s = (d_máx − d_oposto)/(2a), igual a sen θ no plano e sem a parte par. Entregar como proposta.

## Passo 5: vazão (item 5)

- [x] `npm run medir -- portao --vazao-estrita` na linha de base (ou no Passo 1, se já estiver commitado).
  Critério: ≥ 11 932 ticks/s. Conferir com 1/(1/13 932 + 2·Δ), Δ do micro-bench por chamada (2 chamadas por tick).
- [ ] (não precisou) Se estourar, plano B nesta ordem, cada um com o harness de poses refeito no scratchpad contra a
  `referenciaDensa` (erro p99 e máximo, toque perdido): (a) borda 16 → 8 direções com uma bissecção a mais;
  (b) anel 8 → 4. "Face só quando a borda não toca" fica de fora: quebra os casos do flanco (0,22 mm) e do anel,
  em que a face é mais funda que uma borda que também toca. Mudou a amostragem: replays regerados.

## Passo 6: física antes × depois e fechamento

- [x] Pegasus solo, sementes 1 e 2, até 12 s, com `src/tools/diag/diag-rf.ts`: "antes" = disco antigo trocado em
  memória (flat e borracha), "depois" = esta rodada. Penetração (p99, máx), picos de N, pêndulo (r mín/máx).
- [x] `npm run replays:regerar` (nada mudou: a rodada 2 dá os mesmos bits), `npm run portao` verde.

## Resultados (d04d331)

- Vazão: **estimada dentro do orçamento, não verificada.** O portão estrito pela fila deu 10 604 ticks/s com a máquina a
  100% (vitest levou 288 s), abaixo de 11 932 e não comparável aos 13 932 do master parado. A/B no mesmo processo (duelo
  da vazão, ponta antiga × atual, 11 pares intercalados): razão mediana 0,903 (pares de 0,713 a 1,047; meio da faixa
  0,877–0,956) → ~12 590 no master parado (12 220–13 320). Micro-bench: Δ = 3,8 µs por chamada →
  1/(1/13 932 + 2·Δ) ≈ 12 590. O estrito precisa do medidor com a máquina parada. Plano B não aplicado; o mais barato
  seria anel 8 → 4 (mesmo erro no harness de 10 694 poses), mas rende só ~+130 ticks/s e muda os bits: não vale sozinho.
- Sagita: no BB-10 a parte par de d_máx − d_centro vem dos vincos do dump (r ≈ 95, 115, 135, 150 mm; 25–75 µm) e a ímpar
  inclui a incoerência normal × altura da grade (até ~0,7°). Disco rente à normal local ali: t = 0,3–1,0. No Pegasus solo
  (sementes 1 e 2) o disco anda inclinado bem acima de 2° da normal local: t_r1 − t_ímpar > 0,1 em 1,0–2,9% dos ticks de
  contato, Δ raioGiro médio −7 a −15 µm (borda 0,26 mm, cheio 1,85 mm). O contrafactual do antípoda diverge depois de
  ~3 s (caos), então o efeito no fim da corrida não se separa com 2 sementes.

## Critério de saída

`npm test` verde em cada commit; portão verde; vazão estrita ≥ 11 932 ticks/s pela fila (ou o número e o ruído
relatados, se a máquina não parar); plano e rampa iguais ao modelo antigo (≤ 1e-9); referência densa ≤ 1e-6 m;
nenhuma tolerância afrouxada; arquivos ≤ 200 linhas; só + − × ÷ sqrt no código novo.
