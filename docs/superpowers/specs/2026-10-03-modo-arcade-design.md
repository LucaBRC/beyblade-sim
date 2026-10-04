# Modo Arcade: design (03-10-2026)

Decisão do dono (03-10-2026, noite): um **modo Arcade** no jogo, com regras de videogame por cima da física. O modo
simulação de hoje fica como está. Supera a ordem "sugestão 1 → 2" de `acervo/planos/arcade-proposta-2026-10-03.md`:
o controle passa a ser Investida / Block / Desvio (inspirado no beyblade-arena), com a mira sozinha e o 4D escolhido
antes da batalha (decisões que continuam).

Pedido literal: "os beyblades se atraem sempre um pouco. [...] eu sou o pegasus e to indo puto e dou uma pancada em um
libra de stamina, eu não posso perder a mesma quantidade de giro que ele, ele vai tomar mais porque ele tem pouca
defesa [...] sistema defesa, ataque, stamina. tem isso de block no dele que é legal, mas tudo isso precisaria de um
stadium maior e mais hp pros beyblades."

## Princípios

1. **A física continua movendo tudo** (contato, parede, saída, mesa). As regras arcade são uma camada em
   `src/sim/arcade.ts`, determinística, por tick.
2. **HP é o giro real (ω).** Nada de barra separada: o dano tira ω de verdade; a barra mostra ω ÷ ω do lançamento.
   Assim sleep-out, bambeio e ring-out batem com a tela. "Mais HP" = taxas de perda menores e/ou giro de lançamento
   maior no modo arcade.
3. **Tudo no replay.** Todo número arcade (atributos por corpo, ajustes do dono, atração, multiplicadores) vai num
   campo opcional `arcade` do replay e entra no `hashMundo`; valor neutro = física de hoje, e os replays existentes não
   mudam de hash.
4. **Arcade-only.** Nada disso liga no modo simulação nem nas medidas de fidelidade.

## Regras

- **Atributos** ATK, DEF, STA por bey: função pura das peças compiladas (massa, raio e fração de borracha/metal do
  contorno da roda, ponta: raio e atrito), com o tipo oficial como empurrão pequeno; faixas e fonte em `data/`.
- **Ajuste do dono no jogo** (pedido explícito): painel fácil na batalha/seleção para mexer em ATK/DEF/STA de cada bey
  (e voltar ao medido). Guarda em localStorage + exportar/importar JSON (o exe não grava em `data/`). Os valores
  usados na partida vão no replay.
- **Dano assimétrico:** em cada choque bey × bey, cada lado perde ω extra ∝ impulso × ATK do outro ÷ DEF próprio, com
  teto por batida (~20% do ω de lançamento, como o arena) e rampa de assentamento a partir do 1º choque.
  **Aceitação:** Storm Pegasus (ataque) batendo em Flame Libra (stamina): o Libra perde ≥ 2× o ω que o Pegasus perde
  no mesmo choque.
- **Stamina:** escala a perda passiva (ar + ponta) do próprio bey.
- **Atração:** força mútua fraca, sempre ligada no arcade, que puxa um bey para o outro (horizontal, limitada).
- **Controles** (depois das regras): barra que enche com o tempo e com batidas; Investida (impulso na direção do
  oponente, mira sozinha), Block (firmeza/tração e defesa altas por ~2 s, devolve dano se o choque cair na janela),
  Desvio (impulso para longe, puxado ao centro perto da borda). Tudo sobre `ComandoImpulso` + multiplicadores por
  corpo com prazo. CPU por tick com o PRNG do `core`.
- **Pontuação:** escolhida no início (1/1 WBO ou por tipo de fim) + modo endless (decisões de antes).

## Estádios do modo

- **BB-10 maior** (~1,25–1,5×, com a bacia central corrigida pela trilha `bacia-bb10`).
- **Estádio do beyblade-arena:** tigela parabólica + crista gaussiana + 4 bolsos de saída com limiar, gerada no formato
  de mapa de alturas existente (raio real escolhido para bey/parede ≈ 0,106 como no arena).

## Trilhas

| # | Trilha | Depende de | Arquivos |
|---|---|---|---|
| T0+T1 | `arcade-regras`: replay/hash do arcade, atributos, ajuste, dano, stamina, atração | — | `src/sim/arcade.ts`, `data/arcade*`, replay/hash, testes |
| T2 | `estadio-arena`: gerador do estádio do arena (arquivos novos) | — (ligação no compilador só depois da `bacia-bb10`) | `pipeline/` novo, `data/estadios/` novo |
| T2b | BB-10 escalado | `bacia-bb10` | `data/estadios/bb10.ts` |
| T3 | controles + CPU | T1 | `src/game/`, `data/controles.ts` |
| T4 | UI: modo na seleção, barras de HP, painel de ajuste | T1, `impacto-arena` | `src/tools/visao/` |

Antes de qualquer ajuste: medir a linha de base (`npm run medir -- bench`).
