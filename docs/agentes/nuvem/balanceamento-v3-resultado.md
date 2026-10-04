<!-- claude---(balanceamento-v3) -->
# Balanceamento v3: resultado

Branch `trilha/balanceamento-v3`. Medida no commit `e3ad6af` (carimbo dentro de cada JSON em `docs/medidas/balanceamento-v3/`). Nada muda no padrão do jogo: tudo atrás de toggle **desligado**.

## 1. Em duas linhas (para o dono)

- **Dá para balancear na camada Arcade, mas só com uma regra de "elástico"** (quem abre muita vantagem de giro perde giro mais rápido). As alavancas de massa (recuo e inclinação no choque) sozinhas **não** mexem o suficiente.
- **Valor recomendado (a decidir por você):** `elastico = 20`, `tetoElastico = 0,1`, `recuo = 2`, `inclinacao = 2`. Com ele nenhum bey passa de **72%** (hoje o topo é 96%), os pares 100–0 caem de **20 para 12** em 40 e a batalha continua com p50 de **12,2 s** (hoje 13,4 s).

## 2. Diagnóstico curto (por que os dois ganham)

Não refiz o que já estava medido (`balanceamento-diag-resultado.md`, `atributos-v3-resultado.md`). O que vale e o que a medida nova acrescenta:

- Domínio vem da **física**: massa e I3 (correlação 0,77 e 0,79 com a taxa). Com o mesmo giro de lançamento o bey pesado tem mais momento angular; no choque o leve é jogado mais longe (Δv ∝ 1/m), **inclina 30–60°** e a ponta passa a gastar giro dele (círculo vicioso). O pesado fica em 3–10°.
- A duração não é o problema: **88% dos duelos acabam em sleep-out** (giro), só 12% em ring-out (`base`: 210 sleep-out, 29 ring-out, 1 teto em 240). O vencedor é quem ainda gira no fim. A ponta de borracha do Blitz **não** é a causa (ela é um custo dele, já medido).
- Na medida nova (9 beys, pares cruzados, v3 ligado) o topo é o **Phantom Orion (96%)**, depois Fang Leone (75%), Blitz Striker (71%), L-Drago (70%) e Big Bang (59%). O fundo: Dark Wolf 17%, Grand Cetus 4%, Flame Libra 28%. Ou seja, o desenho dos atributos v3 já tirou o Blitz e o Big Bang do 100%, e o domínio agora é do Orion (também pesado: 50,3 g) e dos beys de massa alta em geral.

## 3. A alavanca

Arquivo novo `src/sim/arcade-equilibrio.ts` (≤ 200 linhas), ganchos de uma linha em `arcade-jogo.ts` e `mundo.ts`. **Sem exceção por nome de bey**: tudo por massa, |L| e giro.

| chave (tuning) | faixa | o que faz | padrão |
|---|---|---|---|
| `arcade.equilibrio.recuo` (β) | 0–4 | o Δv horizontal que o corpo toma no choque × f, f = 1 + β(m_i − m_j)/(m_i + m_j), preso em [0,4; 1,6]: o leve é jogado menos longe, o pesado mais | 0 |
| `arcade.equilibrio.inclinacao` (β) | 0–4 | o ΔL horizontal do choque × g, g = 1 + β(\|L_i\| − \|L_j\|)/(\|L_i\| + \|L_j\|): o leve inclina menos (ataca a causa do círculo vicioso) | 0 |
| `arcade.equilibrio.elastico` (κ, 1/s) | 0–50 | **teto de vantagem**: o corpo cujo giro passa de (1 + teto) × o giro médio dos outros perde \|L\|·κ·(razão − 1 − teto)·dt por passo | 0 |
| `arcade.equilibrio.tetoElastico` | 0–1 | a vantagem tolerada antes do elástico agir (só vale com κ > 0) | 0,1 |

Desligado (κ, recuo e inclinação em 0) o objeto das regras não ganha o campo: **hash e replays iguais** (teste `tests/sim/arcade-equilibrio.test.ts`; `tests/replays` verde). Ligado, o hash leva o marcador **−13** e os 4 números.

Por que o elástico e não só a massa: o handicap de dano (diag) e o recuo/inclinação por massa só deslocam o choque; o que decide é o giro que sobra no fim, e o elástico age direto nele, **de qualquer origem** (massa, ponta, contorno), por isso comprime o 100–0. Isto é a alavanca 3 do diag (decisão do dono, ver §6).

## 4. Medida

Comando (uma configuração por execução; fila `npm run medir`): `npm run medir -- balanceamento-v3 -- --nome <nome> --recuo R --inclinacao I --elastico K --teto T`; resumo: `node src/tools/diag/balanceamento-v3/relatorio.ts base e20 e20massa`.
Escopo: **40 pares** (todos × todos entre Big Bang, Blitz, Libra, Fang Leone, Hades Kerbecs, Phantom Orion, Dark Wolf, Grand Cetus e L-Drago = 36, mais Rock Leone × Blitz, Storm Pegasus × Big Bang, Earth Eagle × Blitz e Storm Pegasus × Blitz), **6 sementes** (s × 7919), lados alternados, BB-10, Arcade padrão com v3 ligado, `novaRodada`/`avancar` (o caminho da batalha ao vivo), teto de 75 s. 240 duelos por configuração, nenhum cortado. CPU: 727 + 713 + 710 s = **2150 s (36 min)** na medida final, mais ~11 min de triagem (16 duelos por valor, 13 valores): ~47 min no total.

| config | alavanca | pares 100–0 (de 40) | maior taxa | menor taxa | beys > 80% | duração média / p50 | ring-out / sleep-out / outros | duelos < 4 s |
|---|---|--:|---|---|--:|---|---|--:|
| `base` | desligada | **20** | 96% (Orion) | 0% (Rock Leone, 6 duelos) | 1 | 17,2 s / 13,4 s | 12% / 88% / 0% | 14 |
| `e20` | κ = 20, teto 0,1 | 10 | 82% (Big Bang) | 0% (Rock Leone) | 1 | 17,0 s / 13,4 s | 10% / 88% / 2% | 14 |
| **`e20massa`** | κ = 20, teto 0,1, recuo 2, inclinação 2 | **12** | **72% (Grand Cetus)** | 6% (Flame Libra) | **0** | 16,4 s / 12,2 s | 8% / 90% / 2% | 11 |

Taxa por bey (vitórias + ½ empate; n duelos entre parênteses; ±7 pontos de desvio com n ≈ 50):

| bey | base | e20 | e20massa |
|---|--:|--:|--:|
| Phantom Orion | 96% (48) | 50% | 59% |
| Fang Leone | 75% (48) | 60% | 57% |
| Blitz Striker | 71% (66) | 62% | 59% |
| L-Drago | 70% (48) | 36% | 56% |
| Big Bang Pegasis | 59% (54) | 82% | 64% |
| Hades Kerbecs | 44% (48) | 61% | 56% |
| Flame Libra | 28% (48) | 16% | 6% |
| Dark Wolf | 17% (48) | 24% | 15% |
| Storm Pegasus | 8% (12) | 33% | 67% |
| Grand Cetus | 4% (48) | 61% | 72% |
| Earth Eagle | 0% (6) | 33% | 50% |
| Rock Leone | 0% (6) | 0% | 17% |

Tabelas completas: `docs/medidas/balanceamento-v3/final.md`; triagem (8 pares topo × fundo, 2 sementes): `triagem.md`.

### O que a triagem mostrou (16 duelos por valor, só indicação)
- Recuo sozinho (2 e 4) e inclinação sozinha (2 e 4): Blitz e Orion seguem em 83–100%, Cetus em 0–25%, os 100–0 ficam em 5–8 de 8. **Não resolvem.** O recuo forte (4) encurta a batalha (p50 8,8 s) e mata o ring-out (25% → 6%).
- Elástico κ = 0,5–4: nenhum efeito (a perda por ele é pequena perto da queda natural do giro). κ = 10–40: o Cetus sobe (25% → 100% com 40) e o Blitz desce (83% → 33%). Escolhi κ = 20 (meio da faixa que age).

## 5. Leitura honesta (limites)

- **Meta batida na amostra:** nenhum bey acima de ~80% (máximo 72%), 100–0 de 20 para 12, p50 12,2 s ≥ 8 s.
- **Mas o fundo continua no fundo:** Libra caiu de 28% para 6%, Wolf 15%. O elástico tira de quem está na frente; Libra e Wolf ficam atrás de quem tem mais giro no meio da luta (hipótese; não investiguei o porquê). O balanço ficou mais **parelho no topo**, não uniforme.
- **Ruído:** n ≈ 48 duelos por bey, ±7 pontos; Storm Pegasus, Earth Eagle e Rock Leone têm só 6–12 duelos. O 100–0 é contagem de pares de 6 duelos: ±3 pares.
- **Não medi o recuo e a inclinação isolados na escala cheia** (só na triagem, ruidosa). Por isso a recomendação leva os dois juntos com o elástico (`e20massa`); `e20` sozinho deixa o Big Bang em 82%.
- Duelos < 4 s: 14 → 11 de 240 (não ficou mais curto).

## 6. O que o dono decide

1. **O elástico muda o sentido do jogo:** quem está ganhando no giro é puxado de volta. Isso compensa a vantagem de massa, mas também **achata o valor de quem joga melhor** (uma investida que abre vantagem de giro passa a custar mais) e dilui o tipo/status. Quer o balanço por esse caminho? Se não, a alternativa que sobra é a **alavanca 2 do diag (firmeza por massa)**, que ataca a causa mas precisa da sua aprovação por causa do Ray Unicorno.
2. **Qual valor?** Recomendo `elastico = 20`, `tetoElastico = 0,1`, `recuo = 2`, `inclinacao = 2` (`e20massa`). Nada vira padrão sem sua aprovação: hoje tudo está em 0.
3. **Aceita o fundo (Libra, Wolf) continuar fraco?** Para subi-lo seria preciso outra regra (por exemplo um teto de dano por choque ou a firmeza por massa).

## 7. O que mudou no repositório

Novos: `src/sim/arcade-equilibrio.ts`, `tests/sim/arcade-equilibrio.test.ts` (7 testes: padrão desligado e fora do hash, faixa, fator, recuo, inclinação, elástico), `src/tools/diag/balanceamento-v3/` (`pares.ts`, `trabalhador.ts`, `medir.ts`, `relatorio.ts`), `docs/medidas/balanceamento-v3/`.
Mexidos (todos marcados `claude---(balanceamento-v3)`): `data/arcade.ts` (+4 faixas, comentários juntados: 198 linhas), `data/tuning/arcade.ts`, `src/content/arcade.ts`, `compilar-arcade.ts`, `parametros.ts` (unidades na linha existente), `src/sim/arcade.ts` (interface, faixa, hash −13), `arcade-jogo.ts`, `mundo.ts` (198 linhas), `src/tools/painel-arcade/em-teste.ts` (uma linha), `package.json` (script `balanceamento-v3`), `docs/parametros.md` (regerado).

**Pendente para a janela J** (fora do meu escopo): `src/tools/painel-arcade/textos-novos.ts` não tem o texto de `arcade.equilibrio.recuo`, `.inclinacao` e `.tetoElastico`; a linha do Em teste liga só o elástico (κ = 20), então o conjunto recomendado precisa dos outros três pelo Ajuste fino ou pelo tuning.

## 8. Testes

`npx tsc --noEmit -p .` limpo; `tests/sim/arcade-equilibrio.test.ts` 7/7; `tests/arquitetura` e `tests/replays` verdes.
`npm run portao` (uma vez, no fim): **vermelho, mas igual ao master**: `npx vitest run` dá os mesmos **37 testes vermelhos em 17 arquivos** em `origin/master` (`eaaab81`) e nesta branch (listas idênticas, comparadas com `diff`): `tests/content/atributos-*` e `tests/tools/*` (selecao-atributos, painel-j-ajuste, preset-realista etc.), defasados pelos atributos v3. Não mexi neles. A vazão passou (10842 ticks/s). Um erro meu apareceu e foi corrigido no caminho: faltava a unidade de `elastico` e `tetoElastico` em `parametros.ts` (o portão derrubou 34 arquivos até eu somar as unidades).
