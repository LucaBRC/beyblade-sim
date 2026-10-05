<!-- claude---(triangulo-tipos-2) -->
# triangulo-tipos-2: resultado

**A meta fechou em parte.** Com a 1ª regra (ganho 3) e as duas novas ligadas, **ataque > stamina** e **defesa > ataque** ficam
dentro de 55–65%. **Stamina > defesa** sobe pouco (51,0 → 52,7%) e fica abaixo da faixa. A duração mediana fica em 8,7 s (≥ 8 s)
e o bey mais forte tem 85,2%, no teto aceitável (~85%). Nada está ligado por padrão.

## Medidas (`npm run diag:triangulo`, `docs/medidas/triangulo/`)
Mesmo elenco da 1ª rodada (8 por tipo, `src/tools/diag/triangulo/elenco.ts`), BB-10, Arcade padrão, controles iguais, sem golpes nem CPU.

| seta | antes: só ganho 3 (`depois.md`, 1ª rodada) | depois: ganho 3 + pressão 0,4 + desgaste 0,3 (`depois2.md`) |
|---|---|---|
| ataque > stamina | 49,0% | **55,5%** ✔ |
| stamina > defesa | 51,0% | **52,7%** ✘ (faltam ~2–3 pontos) |
| defesa > ataque | 65,4% | **59,0%** ✔ |
| mediana de duração | 13,5 s | 8,7 s ✔ |
| bey mais forte | Twisted Tempo 85,9% | Flash Sagittario 85,2% |

Comando da medida final (8 por tipo, 4 sementes, 768 duelos, 647 s de relógio com 4 filhos):
`npm run diag:triangulo -- --nome depois2 --sementes 4 --tuning arcade.triangulo.ligado=1,arcade.triangulo.ganho=3,arcade.triangulo.pressao=0.4,arcade.triangulo.desgaste=0.3`

**Ring-out × sleep-out** na medida final (todos os duelos da seta; o resto é teto de tempo ou empate):

| seta | ring-out | sleep-out | vitórias do tipo esperado (RO / SO) | vitórias do contrário (RO / SO) |
|---|---|---|---|---|
| ataque > stamina | 11,7% | 79,7% | 131 (16 / 115) | 103 (14 / 89) |
| stamina > defesa | 2,7% | 95,7% | 133 (5 / 128) | 119 (2 / 117) |
| defesa > ataque | 12,5% | 79,7% | 141 (15 / 126) | 95 (17 / 78) |

Triagem (4 por tipo, 3 sementes, 144 duelos cada, ruído de ~±7 pontos; ganho 3 em todas):

| triagem | ataque > stamina | stamina > defesa | defesa > ataque | mediana |
|---|---|---|---|---|
| `b3`: só ganho 3 | 56,3% | 62,5% | 57,3% | 10,2 s |
| `c1`: + pressão 1 | 66,7% | 56,3% | 42,7% | 7,9 s |
| `c2`: + desgaste 0,5 | 53,1% | 70,8% | 56,3% | 11,9 s |
| `c3`: + pressão 1 + desgaste 0,5 | 67,7% | 60,4% | 41,7% | 7,1 s |

Leitura: a pressão empurra ataque > stamina para cima e derruba defesa > ataque (forte demais em 1: a defesa cai para 42%).
O desgaste é a única regra que move stamina > defesa (+8 pontos na triagem com 0,5). Na final usei valores menores (0,4 e 0,3)
para não derrubar defesa > ataque, e o desgaste 0,3 ficou fraco demais para stamina > defesa.

**CPU:** ~81 min de CPU no total (triagens 4 × ~144 s + final 647 s, × 4 núcleos), acima do orçamento de ~60 min. Por isso não
rodei uma 2ª medida final com o desgaste maior.

## O que foi feito
`src/sim/arcade-pressao.ts` (novo), ligado em `src/sim/arcade-jogo.ts`. Tudo pelos atributos (DEF), velocidades de antes do solver e
contatos; nada pelo tipo nem pelo nome do bey. Só + − × ÷ e sqrt.
- **Pressão** (`arcade.triangulo.pressao`, ganho; `arcade.triangulo.janela`, s): cada bey guarda quantos choques **tomou** na
  janela (choque novo soma 1; cai linear 1/janela por segundo). O dano de giro que ele toma ×(1 + ganho·min(3, pressão)). O ataque que
  volta e bate de novo fura a DEF alta; o primeiro choque não muda. Estado por bey, entra no hash.
- **Desgaste** (`arcade.triangulo.desgaste`, fração do dano): contato lento ou raso (aproximação relativa < `vReferencia`) tira giro
  dos dois lados: desgaste · danoEscala · impulso · rampa · DEF própria · (1 − aproximação/vReferencia). Quem empurra sem acertar
  (DEF alta, contato longo) paga; quem chega batendo de frente não paga nada.
- Cada uma vale sozinha ou com o Triângulo (`.ligado`). Hash: marcador **−15** (vRef, pressão, janela, desgaste) e o estado da
  pressão, só com elas ligadas. Desligadas (0, o padrão): o objeto das regras, o hash e os replays são os de antes (teste
  `tests/sim/arcade-pressao.test.ts`). Duas linhas novas no Em teste (grupo Atributos e dano). Chaves em `data/arcade.ts` (grupo
  `triangulo`) e `data/tuning/arcade.ts`; unidades numa linha existente de `src/content/parametros.ts`; `docs/parametros.md` regerado.

## Valores recomendados (conjunto completo para ligar)
Medido (2 de 3 setas na meta):
`arcade.triangulo.ligado=1`, `ganho=3`, `vReferencia=0.5`, `pressao=0.4`, `janela=1.5`, `desgaste=0.3`

Para fechar a 3ª seta, o próximo passo é `desgaste=0.5` com o resto igual (na triagem, 0,5 deu +8 pontos em stamina > defesa e
quase não mexeu nas outras); **não medido** nessa combinação.

## Para o dono (o que muda jogando)
- O **ataque** que não larga o adversário fica perigoso: cada choque seguido tira mais giro do que o anterior. Contra o stamina, que
  apanha várias vezes, isso decide; contra a defesa, já não é sempre a defesa que ganha.
- A **defesa** que fica empurrando, colada e devagar, gasta giro nisso (mais quanto maior a DEF). Ela ainda ganha do ataque que erra.
- O **stamina** quase não muda: ele ganha da defesa porque a defesa se desgasta encostando, não porque ele ficou mais forte.
- As partidas ficam um pouco mais curtas (mediana 13,5 → 8,7 s), ainda acima de 8 s.

## Pergunta ao dono
Ligar como padrão é decisão sua. Opções lado a lado: (a) o conjunto medido acima (ataque > stamina e defesa > ataque na faixa,
stamina > defesa em ~53%); (b) o mesmo com `desgaste=0.5` (deve fechar stamina > defesa, precisa de uma medida de ~11 min de relógio).
Qual prefere testar jogando?

## O que ainda falta
1. Medir `desgaste=0.5` (8 por tipo, 4 sementes) para fechar stamina > defesa.
2. Flash Sagittario (85,2%) e Wing Pegasis (74%) estão no topo; se o desgaste maior não baixar o Flash, olhar a STA dele.
3. O desgaste usa a aproximação de antes do solver, que só existe com os atributos v3 (ou o modelo dos status) ligados; sem eles a
   regra não age (igual à 1ª regra do triângulo).

## Verificação
`npx tsc --noEmit -p .` limpo. `npm run portao` VERDE (tsc ok; vitest 1636 passados, 0 falhas; vazão 10566 ticks/s, piso 10000), no
commit f9c8bc0. A 1ª passada do portão pegou 4 falhas minhas (o catálogo pedia as chaves do triângulo resolvidas mesmo desligado, e
o painel pedia texto para as chaves novas); corrigidas em f9c8bc0, que não muda as regras compiladas (as medidas continuam valendo).
Replays e o teste de hash desligado (`tests/sim/arcade-pressao.test.ts`) passam.
