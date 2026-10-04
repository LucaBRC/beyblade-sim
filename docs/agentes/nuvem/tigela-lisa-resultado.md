<!-- claude---(tigela-lisa) -->
# Resultado: tigela-lisa (BB-10 com a tigela por perfil C2, como estádio à parte)

Branch `trilha/tigela-lisa` (base `origin/master` e1b1f7b). Medidas com o carimbo **40add0c** (árvore limpa); os brutos estão em
`docs/medidas/tigela-lisa-5s.{json,txt}` e `tigela-lisa-20s.{json,txt}`.

## O que foi feito

- **Estádio `bb10-liso`** ("BB-10 tigela lisa", tecla E: o ciclo pega o id sozinho, `ciclo-estadio.ts` não mudou). É o `bb10.ts` com
  `id`, `nome` e `alturas` trocados (como o `bb10-sem-bacia`): bacia, Tornado Ridge, paredes, saídas, escala e contato iguais; tuning
  espelhado em `data/tuning/bb10-liso.ts` (crista e atrito calibrado). Quem liga é a tecla E: o padrão continua o `bb10`.
- **Mapa** `data/estadios/bb10-liso.alturas.gerado.ts` (gerado por `npm run pipeline:liso` = `pipeline/gerar-liso.ts` +
  `pipeline/alturas-bb10-liso.ts`): perfil radial z(r) com z'' linear por partes ≥ 0 (C2), plano até ra = 90 mm, 19 segmentos, ajustado
  por NNLS com penalidade em ∫z'''² nos 5 anéis do bb_1 (`pipeline/nnls.ts` e `pipeline/perfil-tigela.ts`, trazidos de `f4d36de`; o
  ajuste reproduz o de 03-10: ra 90, 19 segmentos, desvio nos anéis 54,4 / −7,5 / 0,9 / 2,9 / −1,8 µm).
- **A emenda com a bacia é lisa.** A bacia (−D(1 − (r/R)²)², R 110, D 3,4 mm) entra somada na compilação, como hoje, por cima do mapa
  liso. A soma é C1 em r = R (a bacia tem z' = 0 ali; só o z'' dá um salto de 8D/R² = 2,2e-3 /mm) e C2 em ra (o perfil emenda no disco
  com z'' = 0, e a bacia é suave em 90 mm). Teste: `tests/pipeline/tigela-normal.test.ts`, "a emenda com o rebaixo central é lisa".
- **O `bb10` e os replays não mudaram:** `git diff origin/master -- tests/replays data/estadios/bb10.alturas.gerado.ts data/estadios/bb10.ts src/sim src/content` é
  vazio; o teste `tests/pipeline/bb10-liso.test.ts` crava o sha256 do `bb10.alturas.gerado.ts`, e os testes de replay passam.

## Como difere da tentativa de 03-10 (e por quê)

1. **Sem o acervo.** O `dump-3ds` não está no repositório; o gerador parte do mapa do BB-10 já commitado (decodifica o Uint16) e da tabela
   dos 5 anéis (r, y do plano de 03-10, arredondados a 0,01 e 0,001 mm). O perfil entra nos nós com r ≤ 157,5 mm (último anel − 3σ)
   e **mistura por smoothstep** com o mapa do BB-10 nos 4,5 mm antes do vinco de 70° em 162 mm. Nessa faixa o piso ainda tem as
   facetas do dump. A tentativa antiga aplicava o perfil antes do desfoque, o que pedia a malha.
2. **Unidade de 2 µm** (o BB-10 tem 10 µm): com 10 µm o gradiente carrega ±5e-3 de ruído entre nós. A altura máxima é 96,4 mm, e
   96,4 / 0,002 < 65 535. O `AlturasGeradas` já tinha o campo `unidadeMm`, então o formato não mudou.
3. Não há mudança de física: o estádio é dado + mapa. `src/sim`, `src/content` e os replays ficam intactos.

## Testes novos (todos verdes)

- `tests/pipeline/perfil-tigela.test.ts` (8): NNLS, avaliação C2, `aplicarPerfil`, perfil escolhido (ra 90, 19 segmentos, desvio ≤ 55 µm, convexo).
- `tests/pipeline/bb10-liso.test.ts` (7): regerar = arquivo gravado; o `bb10` não mudou (sha256); fora de r ≥ 162,06 só a quantização (≤ 5 µm);
  dentro de r ≤ 157,5 o nó é o perfil (≤ 1 µm); a emenda fica entre o perfil e o BB-10; anéis 1–4 a ≤ 110 µm.
- `tests/pipeline/tigela-normal.test.ts` (5): salto da normal a 0,1 mm no mapa compilado sem a crista. Liso: raio |Δn| 2,38e-3 (limite 2,49e-3),
  |Δ²n| 3,65e-4 (limite 6,39e-4); circunferência |Δ²n| 2,69e-4 (limite 6,39e-4). **O mesmo limite reprova o BB-10 de hoje**: circunferência
  2,09e-3 e raio 2,59e-3 (os dentes). Mapa × vértices dos anéis 1–4: máx 56,1 µm, RMS 28,2 µm.
- `tests/content/estadio-bb10-liso.test.ts` (3): é o `bb10` menos id, nome e mapa; tuning espelhado; compila com a mesma grade.
- `tests/content/estadios-acervo.test.ts`: a lista de estádios ganhou `bb10-liso`.

## Medida leve (item 2)

`npm run diag:tigela-lisa -- docs/medidas/tigela-lisa-5s.json 5` (e `… 20`), depois `node src/tools/diag/tigela-lisa/resumo.ts <json>`.
4 pares de referência (Pegasus × Leone, Pegasus × Libra, Leone × Libra, Wolf × Eagle), semente s·7919 com os lados trocados nas pares, teto 75 s,
caminho da batalha ao vivo (`novaRodada` + `avancar`); física pura = `ARCADE_NEUTRO`, Arcade = o preset de hoje. CPU: 80 duelos em 21 s
(5 sementes) e 320 em 76 s (20 sementes) de relógio com 4 núcleos, ~6 min de CPU por rodada das duas e ~12 min contando a repetição
para o carimbo limpo.

| camada · estádio | n | duração p10 / p50 / p90 (s) | < 2 s | ring-out (saídas / por cima) | sleep-out | |Δ²n| p99 por tick | resíduo da inclinação (mrad rms) |
|---|---|---|---|---|---|---|---|
| **5 sementes** (4 × 5 = 20 por célula) | | | | | | | |
| física · bb10 | 20 | 0,6 / 3,0 / 12,0 | 9 | 16 (16 / 0) | 4 | 8,19e-3 | 1,99 |
| física · bb10-liso | 20 | 0,7 / 2,7 / 7,8 | 8 | 18 (18 / 0) | 2 | 9,45e-4 | 0,93 |
| arcade · bb10 | 20 | 1,8 / 6,9 / 13,3 | 3 | 5 (5 / 0) | 15 | 2,70e-3 | 1,59 |
| arcade · bb10-liso | 20 | 3,1 / 8,4 / 13,3 | 2 | 2 (2 / 0) | 18 | 5,19e-4 | 0,73 |
| **20 sementes** (80 por célula) | | | | | | | |
| física · bb10 | 80 | 0,5 / 3,0 / 12,0 | 28 | 71 (69 / 2) | 9 | 5,13e-3 | 2,13 |
| física · bb10-liso | 80 | 0,5 / 2,9 / 12,0 | 30 | 72 (72 / 0) | 8 | 9,08e-4 | 0,93 |
| arcade · bb10 | 80 | 0,9 / 6,8 / 14,1 | 12 | 24 (24 / 0) | 56 | 2,58e-3 | 1,56 |
| arcade · bb10-liso | 80 | 1,8 / 6,7 / 13,3 | 9 | 18 (18 / 0) | 62 | 5,09e-4 | 0,70 |

Nenhum duelo bateu no teto de 75 s. "Saídas" = o fato `saiu` com índice de saída; "por cima" = `saida` nula (parede).

**Pulo de inclinação sob o bey.** Normal do chão no ponto do centro de massa (a ponta fica a ≤ 1,4 mm dele), a cada tick, só com o bey na tigela
fora da Tornado Ridge (r de 97 a 120 e de 145 a 157 mm: o ressalto é o mesmo nos dois estádios). Com 20 sementes:

| | |Δn| p99 por tick | |Δ²n| p99 por tick | resíduo da inclinação contra a média móvel de 21 ticks |
|---|---|---|---|
| física · bb10 → liso | 9,86e-3 → 8,47e-3 | 5,13e-3 → 9,08e-4 (÷ 5,6) | 2,13 → 0,93 mrad (−56%) |
| arcade · bb10 → liso | 5,24e-3 → 5,29e-3 | 2,58e-3 → 5,09e-4 (÷ 5,1) | 1,56 → 0,70 mrad (−55%) |

O |Δn| por tick quase não muda: ele é dominado pelo movimento do bey na tigela curva, não pelas facetas. O |Δ²n| e o resíduo caem pela metade ou
mais, que é o que os dentes explicam. Sobram ~0,7–0,9 mrad, que são nutação do próprio bey e a bacia (a medida é no centro de massa, não
na ponta).

## O que mudou nas saídas

**Na prática, nada que a medida consiga separar do ruído.**

- **A saída é a mesma.** Todo ring-out acontece a r = 185–186 mm pelas 3 saídas, nas mesmas proporções (índice 0/1/2: 40/25/28 no BB-10 e
  41/24/25 no liso, nas 20 sementes). A diferença está só em 2 saídas por cima da parede no BB-10 de hoje (física) contra 0 no liso: n = 2, nada a concluir.
- **Física pura:** ring-out 89% → 90%, < 2 s 35% → 38%, p50 3,0 → 2,9 s. Com a mesma semente, 67 de 80 duelos terminam do mesmo jeito e 16
  terminam com a mesma duração até 50 ms (o 1º choque decide, e a tigela quase não entra).
- **Arcade:** ring-out 30% → 22,5% (24 → 18 de 80), sleep-out 70% → 77,5%, < 2 s 15% → 11%, p10 0,9 → 1,8 s, p50 6,8 → 6,7 s. É a única diferença
  que parece uma direção (o liso tira um pouco do ring-out cedo), mas com 80 duelos por célula a diferença é de ~1σ (z ≈ 1,1, p ≈ 0,28). Com a mesma
  semente, 28 de 80 duelos terminam de outro jeito: o Arcade amplifica diferenças pequenas do chão, como o caos já amplifica.
  Hipótese não testada: as facetas davam "chutes" que lançavam o bey para fora nos primeiros segundos. Para decidir, faltam ~200 sementes por célula.
- **Por quê, em duas linhas:** o BB-10 liso difere do de hoje em até 1,1 mm de altura na tigela (RMS 0,47 mm em r < 157,5; o meio das facetas, que o perfil convexo pelos vértices deixa acima das cordas), e o caminho para a
  saída (a rampa e a parede com as 3 saídas, onde os ring-outs foram registrados a r = 185–186 mm) é idêntico. O que o liso muda é a normal sob o bey (acima), não o balanço de energia nem a geometria da saída.

## Aproximações e o que ficou de fora (regra 9 de `docs/agentes/LEIA-ME.md`)

- Anéis arredondados a 0,01 mm (r) e 0,001 mm (y), vindos do plano de 03-10 e não do OBJ (que não está aqui): o ajuste reproduz ra 90 / 19 segmentos e os
  mesmos desvios; o efeito no mapa é abaixo da quantização de 2 µm.
- O perfil entra no mapa **sem o desfoque** de σ = 1,5 mm do BB-10 (que o mudaria em até 41 µm, a partir de 150 mm): o liso passa mais perto dos anéis do que o mapa de 03-10 (56 µm contra 69 µm).
- A faixa de 4,5 mm antes do vinco de 162 mm continua com as facetas do dump (mistura C1). O teste do salto da normal vai só até 155 mm.
- Não rodei a medida de `fidelidade`/`bench` pela fila (estádio opcional, comportamento de fidelidade não é alvo). Não mexi em `rodape.ts`: a
  tela de seleção mostra o id (`bb10-liso`, como o `bb10-sem-bacia` mostra `bb10-sem-bacia`); o HUD da batalha mostra o nome "BB-10 tigela lisa".

## Perguntas ao dono

1. **O liso passa a ser o padrão?** A medida diz que o desfecho das rodadas não muda de forma detectável; o ganho é de "sensação" (a normal sob o
   bey, sem os dentes de 11,25°). Isso é decisão sua; por ora é só opção na tecla E.
2. Quer o rótulo "BB-10 tigela lisa" também na tela de seleção (hoje `bb10-liso`)? É uma linha em `src/tools/visao/selecao/rodape.ts`.
3. Vale um liso também para o `bb10-sem-bacia` (a variante seria o mesmo perfil sem o rebaixo)? Não fiz.

## Portão

`npm run portao` (uma vez, em 40add0c): tsc ok; vazão 11 986 ticks/s (piso 10 000); vitest 1 584 passam, **1 falha que já existe no master**:
`tests/tools/electron.test.ts > resolve a janela arcade` (caminho `D:/app/dist` do Windows lido no Linux; confirmei no `origin/master` limpo, mesma falha).
