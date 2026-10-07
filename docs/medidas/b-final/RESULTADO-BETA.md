# O β_I do T3: resultado (regra em REGRA-BETA.md, commitada antes; código 8d1b8106)

Pela fila. Rebaseado sobre o master 4be2b462 antes de medir.

## (b) A medida: triângulo da C00 com as entradas cruas (`docs/medidas/triangulo/beta-C00`, 768 duelos)

Reproduz a B final bit a bit: as mesmas setas (41,0 / 56,3 / 67,4%) e o mesmo g no teto, **15,5% (975 de 6294)**.

## (c) A grade offline (6294 impactos; `node src/tools/diag/triangulo/grade-beta.ts docs/medidas/triangulo/beta-C00.json`)

| β_I | kD | g cru > 1,5 | efeito (média de \|ln g\|) | passa (≤ 5%) |
|--:|--:|--:|--:|---|
| 2 | 0,5 | 15,5% | 0,3413 | não |
| 2 | 0 | 31,6% | 0,3717 | não |
| 1,5 | 0,5 | 9,1% | 0,2716 | não |
| 1,5 | 0 | 17,3% | 0,3004 | não |
| **1** | **0,5** | **3,3%** | **0,1882** | **sim** |
| 1 | 0 | 6,4% | 0,2106 | não |
| 0,5 | 0,5 | 0,1% | 0,1048 | sim |
| 0,5 | 0 | 0,0% | 0,1049 | sim |

Ordem da escolha: **β_I 1, kD 0,5** → β_I 0,5, kD 0,5 → β_I 0,5, kD 0. A de β_I 1 tem o maior efeito entre as que passam, longe do empate
(0,1882 contra 0,1048, 44% abaixo).

## (d) A confirmação (`docs/medidas/triangulo/beta-conf-b1`, β_I 1, kD 0,5, 768 duelos)

**g no teto: 4,0% (252 de 6253) ≤ 5% → o T3 fecha com β_I 1, kD 0,5** (a grade previa 3,3%; as trajetórias mudaram pouco). Sem descida.

Informação (não decide): atk > sta 42,4%, sta > def 57,0%, def > atk 72,7%; maior bey 83,6% (twisted-tempo), menor 15,6% (galaxy-pegasus);
duração mediana 10,3 s. Contra a C00 (β_I 2): a M5 cai de 89,1% para 83,6%, a M6 fica (16,4 → 15,6%), def > atk sobe (67,4 → 72,7%).

## Aplicado

`arcade.v4.tombo.inclinacao` = 1 no tuning e no `PADRAO_TOMBO_V4` (o padrão do v4; só com `arcade.atributos.modelo = 2`). O hash do modelo 2
muda (o −13 e o −25 levam o 1); o do modelo 1 não. Nenhum replay é do modelo 2.
