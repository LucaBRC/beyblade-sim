<!-- claude---(estadio-arena) -->
# Estádio arena: ligação, bolsos (soleira e largura) e convivência com a `bacia-bb10`

Trilha `estadio-arena`. O estádio carrega pelo caminho do BB-10 **sem tocar** em `compilar-estadio.ts` nem em `bb10.ts`:
`compilarEstadio`, `compilarArena` (saídas medidas no mapa), `compilarMesa`, `criarBancada(dados, 'arena')` e
`criarContexto(dados, 'arena')` já aceitam qualquer id de `dados.estadios`. Nada a aplicar no compilador.

## Como selecionar

- Batalha: `?estadio=arena` (com `?a=…&b=…`), tecla **E** e o rodapé da seleção (tecla E na seleção).
- Bancada / Node: `criarBancada(dados, 'arena')`; sanidade: `node src/tools/diag/arena-sanidade.ts [n] [arena,bb10]`.
- Ganchos (linhas em arquivos que outras trilhas tocam):
  - `src/tools/visao/estadio-visao.ts:16` (import) e `:38`: no ramo de grade do master (todo id de `dados.estadios`),
    `modo === 'arena'` usa `malhasArena` (arquivo novo `estadio-arena-visao.ts`) no lugar de `malhaEstadio`.
  - A seleção (`main.ts`, `interface-batalha.ts`) ficou igual ao master: o `idsDosEstadios` de `ciclo-estadio.ts` já
    inclui todo estádio de grade, então o `outrosEstadios` desta trilha saiu no merge de 04-10 (36d150a).

## Bolsos: soleira de 5 mm e ±0,15 rad (conserto só por dado e gerador, 04-10-2026)

No beyblade-arena, o bey alinhado com um bolso só sai se a velocidade para fora na parede passar de 0,7 u/s
(`src/sim/constants.ts:39`, `src/sim/physics.ts:637-659`). Aqui o bolso é **só geometria** (sem parede no setor do bolso,
a tigela segue até a rampa que desce até 0 em 232 mm), e os ±0,26 rad do original davam ring-out fácil demais. O dono
aprovou consertar sem tocar em `src/sim`:

- **Valores** (`BOLSOS_ARENA` em `data/estadios/arena.ts`, faixas com fonte `design`; o gerador usa o meio e
  `tests/pipeline/arena-soleira.test.ts` confere o gerador contra o dado e fixa os dois no mapa gerado):
  - soleira **5 mm** (faixa 4 a 6): smoothstep de u = −3 mm (ainda na tigela, só no setor do bolso) até a face de dentro
    da parede, topo até u = 1 mm e desce até u = 4 mm (`PERFIL_ARENA.soleira` em `pipeline/alturas-arena.ts`). Depois
    do desfoque (σ 1,5 mm) o pico no mapa fica 3,3 mm acima da borda da tigela (36,3 mm em r = 217) e a face sobe com
    declive máximo 1,26 (< √3, a mesma regra da crista do BB-10).
  - meia-largura **0,15 rad** (faixa 0,13 a 0,17); o compilador mede ±0,144 rad. Abaixo de ~0,11 rad (= asen(23/217),
    o raio do bey) o corpo não passa.
- **Limites da forma:** o compilador mede as saídas no anel do meio da parede (222 mm), com limite de 50% do topo do anel
  (61,3 mm → 30,7 mm). O chão do bolso em 222 mm fica em 25,4 mm; soleira mais larga ou mais para fora fecharia o bolso.
  Declive máximo da face medido no mapa: 1,26 com 5 mm, 1,47 com 6 mm, 1,90 com 8 mm: o √3 cai perto de 7 mm.
- Os dois números ficam fora do esquema do estádio (são do gerador, como a grade): **não** aparecem em `docs/parametros.md`.

### Sanidade (Pegasus × L-Drago, 20 sementes, teto 75 s; `node src/tools/diag/arena-sanidade.ts 20 arena,bb10`)

Antes e depois com a árvore limpa. O master andou entre 03-10 e 04-10 (o arcade do BB-10 caiu de 73 s para 13,5 s de
p50), então o "antes" que vale é o do merge (36d150a); o de efe035e fica como histórico.

| Estádio · camada | efe035e (03-10) | 36d150a (antes) | **1ff4034 (depois)** |
|---|---|---|---|
| arena · física pura | p50 2,1 s · < 2 s 10/20 · 18 bolso, 2 parou | p50 2,1 s · 10/20 · 18 bolso, 2 parou | **p50 24,7 s** · p10 1,2 · p90 35,1 · **4/20** · 14 parou, 5 bolso, 1 parede |
| arena · arcade | p50 2,4 s · 10/20 · 20 bolso | p50 11,7 s · 2/20 · 12 parou, 8 bolso | **p50 15,9 s** · p10 10,9 · p90 24,3 · **0/20** · 20 parou |
| bb10 · física pura (controle) | p50 28,2 s · 3/20 | p50 27,4 s · 4/20 · 12 parou, 8 bolso | igual: p50 27,4 s · 4/20 · 12 parou, 8 bolso |
| bb10 · arcade (controle) | p50 73,1 s · 1/20 | p50 13,5 s · 0/20 · 20 parou | igual: p50 13,5 s · 0/20 · 20 parou |

Rodadas de ajuste (sempre ±0,15 rad; árvore com mudança sem commit, só para escolher):

| Soleira | física pura | arcade |
|---|---|---|
| 0 mm | p50 4,2 s · 7/20 < 2 s · 9 bolso, 2 parede | p50 12,6 s · 0/20 · 3 bolso |
| 3 mm | p50 24,2 s · 5/20 · 5 bolso, 1 parede | p50 13,5 s · 0/20 · 20 parou |
| **5 mm** | p50 24,7 s · 4/20 · 5 bolso, 1 parede | p50 15,9 s · 0/20 · 20 parou |

- Estreitar sozinho não basta (física com 7/20 < 2 s); a soleira é o que segura. Com ela, o arena fica no ritmo do BB-10
  nas duas camadas. No arcade, todas as 20 terminam por `parou`: o p50 é ditado pela queda de giro (como no BB-10), e não
  pelo bolso, então a diferença entre 13,5 s e 15,9 s está dentro do ruído das sementes.
- Uma saída por cima da parede na física (`saida` null): o ângulo cai fora das saídas medidas (±0,144), mas pode estar
  dentro do setor do gerador (±0,15), ou o bey passou por cima da quina. Não investigado.
- O limiar de velocidade de verdade (porta em `src/sim`: `Saida.velocidadeMinima` e reflexão no passo) continua não feito;
  com a soleira, não parece mais necessário.

## Convivência com a `bacia-bb10` (já no master)

- O merge de 04-10 (36d150a) trouxe a bacia; nada no compilador depende desta trilha e o mapa do arena regerado saiu
  idêntico. Se `compilarEstadio` ou o formato da grade mudarem de novo, regerar `data/estadios/arena.alturas.gerado.ts`
  (`node pipeline/gerar-arena.ts`) e rodar `tests/pipeline/arena*.test.ts` e `tests/content/estadio-arena.test.ts`.
- O arena não tem campo `bacia`: a tigela já é parabólica.
- O tuning calibrado do contato do BB-10 (`data/tuning/calibracao.ts`: atrito 0,037 / 0,10 / 0,24) **não** vale para o
  arena: as chaves são `estadios.arena.contato.*` e ficam no meio da faixa (0,235 / 0,26 / 0,625), como nos labs.
  Testado em 03-10, com os bolsos antigos: copiar o atrito do BB-10 não mudava o quadro de ring-out (19 de 20 saíam).
