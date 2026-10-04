<!-- claude---(triangulo-tipos) -->
# triangulo-tipos: resultado (branch `trilha/triangulo-tipos`)

**Meta não atingida.** O mecanismo existe, atrás de toggle desligado, e move o triângulo na direção certa, mas as três setas não ficaram em 55–65% ao mesmo tempo (orçamento de CPU esgotado: ~88 min só na medida "antes").

## Medidas (`npm run diag:triangulo`, `docs/medidas/triangulo/`)
Elenco: 8 beys por tipo (`src/tools/diag/triangulo/elenco.ts`). Big Bang e Blitz ficam fora (domínio de massa/I3). Em ataque e defesa entram os 8 de maior ATK / DEF; stamina são os 8 que existem. As massas ficam em 35–55 g nos três tipos. BB-10, Arcade padrão, lados alternados.

| seta | antes (8/tipo, 6 sem., 1152 duelos, `antes.md`) | depois (ganho 3, 8/tipo, 4 sem., 768 duelos, `depois.md`) |
|---|---|---|
| ataque > stamina | 38,0% | 49,0% |
| stamina > defesa | 56,8% | 51,0% |
| defesa > ataque | 71,6% | 65,4% |
| mediana de duração | 15,9 s | 13,5 s |

Pior bey no depois: Twisted Tempo 85,9% (no antes: Phantom Orion 88%, Twisted Tempo 83%); nenhum passa muito de ~85%. Duração ≥ 8 s: ok.
Varredura reduzida (4 beys/tipo, 3 sementes, 144 duelos, ruído ~±7 pontos): ganho 0 → 38/65/60 (`t0`); ganho 2 → 53/72/66 (`t1`); ganho 4 → 55/59/52 (`t2`).
Não medi o equilíbrio (informativo): faltou orçamento. A ferramenta aceita `--equilibrio 1`.

## Como cada um vence (antes → depois)
Quase tudo é sleep-out (80–95%) nas duas medidas; ring-out fica entre 6 e 13% nas três setas. Hoje o ataque perde por gastar giro parado (perda passiva alta, nota STA baixa) antes de bater o suficiente.

## O que foi feito
`src/sim/arcade-triangulo.ts`: o dano de giro que o alvo toma cresce com a velocidade com que o atacante vinha em cima dele (componente da velocidade antes do solver na linha dos centros): ×(1 + ganho·min(2, v/vReferencia)). A DEF do alvo continua dividindo o dano. Sem tabela de tipo e sem exceção por nome. Chaves: `arcade.triangulo.ligado` (0), `.ganho` (faixa 0–4), `.vReferencia` (0,2–2 m/s). Marcador de hash −14, só quando ligado. Desligado, hash e replays não mudam (replays e catálogo verdes). Linha no Em teste (grupo Atributos e dano).
Os atributos v3 já carregam `empurraoTipo` (viés pequeno de tipo); não fui eu que o pus.

## Valor recomendado
`ganho` 2 a 3, `vReferencia` 0,5 m/s, mas **ainda não é um padrão**: a seta stamina > defesa cai com ganho alto (57 → 51%) e ataque > stamina empaca perto de 50–55%. Não liguei como padrão.

## Para o dono (o que se sente jogando)
Com ligado, o ataque que corre para cima de um bey leve ou parado tira bem mais giro dele, e o stamina deixa de passar por cima do ataque sempre. A defesa ainda segura o ataque na maioria das vezes. A diferença entre stamina e defesa quase some, porque nada nesta regra favorece o stamina contra a defesa.

## Próximos passos (não feitos)
1. Para o stamina vencer a defesa: gastar menos giro parado quando ninguém bate nele, e a defesa perder giro ao empurrar sem acertar.
2. A "pressão" por choques repetidos (com estado, entra no hash) para o ataque furar a DEF alta (Phantom Orion).
3. Outros: a defesa devolver recuo ao atacante e o ataque pagar quando erra. Cada um precisa de uma medida própria.

## Verificação
`tsc`: só os 3 erros `three.quarks` que já existem no master. `npm run portao`: vermelho, igual ao master (37 testes falham nos dois, medido no mesmo `origin/master`: atributos v3 padrão e vfx sem `three.quarks`; vazão 12160 ticks/s). Fronteiras (≤200 linhas), replays e catálogo passam.
