<!-- claude---(estadio-arena) -->
# Estádio arena: ligação, limiar dos bolsos e o que fica para depois da `bacia-bb10`

Trilha `estadio-arena`. O estádio carrega pelo caminho do BB-10 **sem tocar** em `compilar-estadio.ts` nem em `bb10.ts`:
`compilarEstadio`, `compilarArena` (saídas medidas no mapa), `compilarMesa`, `criarBancada(dados, 'arena')` e
`criarContexto(dados, 'arena')` já aceitam qualquer id de `dados.estadios`. Nada a aplicar no compilador.

## Como selecionar

- Batalha: `?estadio=arena` (com `?a=…&b=…`), tecla **E** e o rodapé da seleção (tecla E na seleção).
- Bancada / Node: `criarBancada(dados, 'arena')`; sanidade: `node src/tools/diag/arena-sanidade.ts [n] [arena,bb10]`.
- Ganchos (linhas em arquivos que outras trilhas tocam):
  - `src/tools/visao/estadio-visao.ts`: o ramo de grade vale para todo id de `dados.estadios` e chama `criarContexto(dados, modo)`;
    `modo === 'arena'` usa `malhasArena` (arquivo novo `estadio-arena-visao.ts`).
  - `src/tools/visao/main.ts`: as duas listas de ids (`?estadio=` e tecla E) passam por `outrosEstadios(dados)`.
  - `src/tools/visao/interface-batalha.ts` (`criarTela`): idem, para o rodapé da seleção. A trilha T4 (UI) mexe aí.

## Bolsos: o limiar de velocidade

No arena, o bey alinhado com um bolso só sai se a velocidade para fora na parede passar de 0,7 u/s
(`src/sim/constants.ts:39`, `src/sim/physics.ts:637-659`); senão a parede devolve com e = 0,55. Aqui o bolso é **só
geometria**: sem parede em ±0,26 rad, a tigela segue até r = 217 mm e desce em rampa (smoothstep) até 0 em 232 mm.

- **Limiar implícito da geometria:** a ponta sobe de r = 194 mm (centro do bey quando a borda encosta na parede) até o
  topo da rampa (r = 216): Δh = 4,9 mm medidos no mapa, v = √(2gΔh) = **0,31 m/s**, contra 0,7 u/s × 0,217 = 0,15 m/s
  no arena (razão ~2). Mas é um limiar de energia da ponta, não uma porta: o corpo do bey (raio 23 mm) bate nos lados do
  recorte, e a janela efetiva do centro fica em ~±0,15 rad.
- **Sanidade (Pegasus × L-Drago, 20 sementes, teto 75 s; `src/tools/diag/arena-sanidade.ts`, rodada na árvore limpa em efe035e):**

  | Estádio · camada | p10 | p50 | p90 | < 2 s | Fins |
  |---|---|---|---|---|---|
  | arena · física pura | 1,1 s | 2,1 s | 25,4 s | 10/20 | 18 ring-out por bolso, 2 parou |
  | arena · arcade | 1,1 s | 2,4 s | 6,6 s | 10/20 | 20 ring-out por bolso |
  | bb10 · física pura | 1,6 s | 28,2 s | 37,7 s | 3/20 | 15 parou, 5 ring-out |
  | bb10 · arcade | 2,3 s | 73,1 s | 75 s | 1/20 | 6 parou, 9 teto, 5 ring-out |

  Com 4 bolsos de 30°, o arena termina quase sempre por ring-out, metade logo depois do 1º choque (~1 s): os choques
  daqui jogam o bey para fora bem acima de 0,31 m/s. Sozinho, o bey não sai (5 sementes, 20 s), e o atrito calibrado
  do BB-10 não muda o quadro.
- **O que o limiar de verdade exigiria em `src/sim`** (não feito; fronteira da trilha):
  1. `Saida` (`src/sim/arena.ts`) ganhar `velocidadeMinima?: number` (m/s), preenchida por `compilarArena` a partir do dado
     (`estadio.bolsos.limiar`, faixa com fonte `constants.ts:39`), e o `hashMundo`/replay verem o campo (neutro = ausente).
  2. Uma porta no passo: com o centro do bey num setor de saída e a borda além da face de dentro da parede, se a
     velocidade radial for menor que o limiar, refletir como na parede (e do contato do estádio) e devolver a posição,
     como `resolveWall` do arena. Isso cria uma parede invisível que o mapa não tem, então o chão e o visual discordam
     até a bola passar: por isso a decisão é do Claude principal.
  - Alternativa sem `src/sim`: uma **soleira** na boca do bolso (relevo de alguns mm no gerador). Sobe o limiar de
    energia, mas vale para a ponta, não para a velocidade do corpo; e estreitar o bolso (faixa de 0,15 a 0,26 rad)
    também baixa o ring-out. As duas são só dado e gerador.

## Depois do merge da `bacia-bb10`

- Nada no compilador depende desta trilha. Se a `bacia-bb10` mudar a assinatura de `compilarEstadio` ou o formato da
  grade, regerar `data/estadios/arena.alturas.gerado.ts` (`node pipeline/gerar-arena.ts`) e rodar
  `tests/pipeline/arena.test.ts` e `tests/content/estadio-arena.test.ts`.
- Se a bacia passar a ler um campo novo do estádio (ex.: `bacia`), o arena não precisa dele: a tigela já é parabólica.
- O tuning calibrado do contato do BB-10 (`data/tuning/calibracao.ts`: atrito 0,037 / 0,10 / 0,24) **não** vale para o
  arena: as chaves são `estadios.arena.contato.*` e ficam no meio da faixa (0,235 / 0,26 / 0,625), como nos labs.
  Testado: copiar o atrito do BB-10 não muda o quadro de ring-out (19 de 20 saem, 10 em até 1,2 s).
