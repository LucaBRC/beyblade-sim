# B final do Atributos v4: a regra, escrita ANTES da medida (Crivo, 2ª rodada da janela 2, 07-10-2026)

Commitada antes de qualquer número da B final. Código: `163c9871` (o gMax 1,5 já ligado no modelo 2).

## O que roda (pela fila, mesmo commit, mesmas sementes)

| config | tuning | triângulo (`diag:triangulo`, passo 1, 4 sementes: 8 beys por tipo, 768 duelos, 256 por seta) | elenco (`balanceamento-v3`, 40 pares × 6 sementes = 240) |
|---|---|---|---|
| **C00** | `arcade.atributos.modelo=2` (ganho 0, kE 1: o padrão do v4) | `b-C00` | `b-C00` |
| **C10** | `arcade.atributos.modelo=2,arcade.v4.triangulo.ganho=1.5` | `b-C10` | `b-C10` |

## Metas (6), pelo triângulo

M4 cada uma das 3 setas em 55–65%; M5 maior taxa de bey ≤ 75%; M6 menor taxa de bey ≥ 25%; M10 duração mediana das 3 setas em 10–20 s.
Placar = quantas cumpre (0–6). D = a soma, em pontos percentuais, do quanto as 5 metas de taxa (3 setas, M5, M6) ficam fora da faixa.

## Decisão

- **A C10 vira o padrão do v4 (ganho 1,5) só se** (a) o placar da C10 for MAIOR que o da C00, ou (b) os placares forem iguais e D(C00) − D(C10) ≥ 7 pp.
- **Senão, o padrão fica ganho 0** (a C00), inclusive se a C10 tiver placar menor.
- **O g no teto:** a fração de impactos com o g do T3 no teto (o cru acima do gMax) ≤ 5% em cada configuração, no triângulo (o elenco). Se passar de 5%, o teto deixou de cortar só a cauda: o relatório volta a pedir a alavanca do β_I (Crivo), e a decisão acima fica valendo só para o ganho.
- **Informação** (não decide aqui): do `balanceamento-v3`, os pares 100–0 (M7 ≤ 12), maior e menor taxa no elenco, p50 e ring-out × sleep-out.
- **Vão ao dono como falha, qualquer que seja o resultado, se continuarem fora:** M5, M6, M10 e o ring-out total (12,5% na A2 contra os 20–35% da M8).
