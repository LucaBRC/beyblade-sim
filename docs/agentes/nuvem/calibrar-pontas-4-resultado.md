<!-- claude---(calibrar-pontas) resultado da 4ª etapa: auto-KO e normal do choque, 05-10-2026 -->
# Resultado: calibrar-pontas, 4ª etapa (auto-KO e normal do choque)

Branch `trilha/calibrar-pontas`, commit `2d520b6` (código) e este relatório. Trabalho autorizado pelo dono com ele fora,
combinado com a sessão de gameplay (diagnóstico das batalhas): **física e pontas aqui, gameplay lá**. O padrão do jogo
não mudou: a opção nova está **desligada**, e os replays são os mesmos.

## Resumo para o dono

1. **Auto-KO.** "Tombou" só conta como eliminação com o bey ainda girando acima de **20 rad/s** (4× o limite de
   "sem-giro" do sim). Quem deita no fim do giro tomba com 15–16 rad/s (o Byxis, aos ~160 s); os tombos cedo, com
   29–107 rad/s (aos 7–14 s). A sessão de gameplay recebeu a regra para usar a mesma no placar.
2. **Normal do choque bey × bey:** nova opção `fisica.choqueNormalLimitada`, **desligada**. Com ela, o ângulo entre a
   parte horizontal da normal e a radial do bey atingido fica limitado a atan(`fisica.choqueTangenteMax`). Medi 3
   valores:
   - **0,36 (≈ 20°):** quase igual ao desligado;
   - **0,18 (≈ 10°): o melhor.**
     - nenhum comportamento de fidelidade que passava quebra;
     - Pegasus × Leone vai de 0,6 para 11 s de mediana, com 50% de saídas da arena (eram 98%);
     - Libra × Leone vai de 13 para 19 s, 50% × 50%;
   - **0 (radial pura, a proposta da sessão de gameplay): quebra 2 comportamentos que passavam.**
     - o 3: com giro igual, o coice cai de 2,15 para 0,31 m/s, igual ao do giro oposto;
     - o 9: o estilo do Pegasus deixa de mudar o duelo.
     - As lutas ficam bem mais longas (Libra × Leone, 92 s no bench), mas à custa do smash.
3. **Decisão do dono:** ligar a opção por padrão? Com que valor? Recomendo 0,18. Isso muda os replays e os cenários de
   semente fixa do Arcade (sessão de gameplay).
4. **O contato macio não é caminho:** o coordenador já o testou e desligou ("a mola não muda o choque", `data/fisica.ts`).

## 1. Auto-KO: o giro no momento do tombo (10 sementes, solo, calibração da opção B)

| bey (ponta) | fins por eliminação ou tombo: tempo e ω no fim / ω no lançamento (rad/s) |
|---|---|
| Flame Byxis (wd) | 10× tombou aos 157–163 s com ω **15–16** / ~500 (fim de vida) |
| Mercury Anubis (xf) | tombou aos 10–13 s com ω **29–91** (6×); saiu aos 1 s |
| Omega Dragonis (xf) | tombou aos 11–12 s com ω 31–39; saiu aos 2 s |
| Lightning L-Drago (hf) | tombou aos 10–12 s com ω 44–107 (4×) |
| Diablo Nemesis (x-d) | tombou aos 11–13 s com ω 42–63 (4×) |
| Wing Pegasis (wf) | tombou aos 13–14 s com ω 36–41 (2×) |
| Galaxy Pegasus (r2f) | tombou aos 7 s com ω 69 |
| Evil Befall (ewd), Meteo L-Drago (lf) | só saídas (3–5 s, ω 317–430) |

Regra: `GIRO_TOMBO_KO = 4 × GIRO_MINIMO = 20 rad/s` e `autoKO(fim, giroFinal)`, em `src/tools/calibrar/medicao.ts`.
A tarefa agora devolve `giroFinal`. A calibração não foi refeita: a regra só tira o falso KO do Byxis, que não mede
ponta, e os tombos cedo dos beys de referência continuam contando.

## 2. A normal do choque (`fisica.choqueNormalLimitada` + `fisica.choqueTangenteMax`)

O que faz:
- Em `normalDoContato` (`src/sim/normal-contato.ts`), a parte horizontal da normal é decomposta em radial e
  tangencial, no quadro do bey atingido.
- A tangencial fica ≤ `choqueTangenteMax` × a radial. A vertical fica, e o vetor volta a ter norma 1.
- Só usa + − × ÷ e sqrt. Vale para o contato e para o manifold.

Detalhes de implementação:
- Toggle 0/1 com limiar 0,5, como o `contatoBolaExato`. Sem tuning, fica desligado: o spec não ganha o campo, e o
  caminho é o mesmo de antes, bit a bit.
- A faixa da tangente vai de 0 a 0,5 (0 = radial; 0,18 ≈ 10°; 0,36 ≈ 20°; 0,5 ≈ 27°).
- Testes: `tests/sim/choque-normal-limitada.test.ts` (5).

### Medidas

Fidelidade dos arquivos de duelo (`duelo.fid`, `giro.fid`, `slice-duelo.fid`), cada variante numa worktree temporária
com um tuning extra (`zz-choque.ts`, que não foi commitado), em `2d520b6`. O "desligado" é a fidelidade da 3ª etapa
(`25f585c`, mesma física). O bench usa `npm run bench`.

| medida | desligado | tan 0,36 (≈ 20°) | **tan 0,18 (≈ 10°)** | tan 0 (radial) |
|---|---|---|---|---|
| fidelidade nesses 3 arquivos | 4 ok · 5 falham | 4 ok · 5 falham (as mesmas) | **4 ok · 5 falham (as mesmas)** | 2 ok · 7 falham (**+3 e +9**) |
| [3] coice com giro igual / oposto (m/s) | 2,154 / 0,331 | 1,213 / 0,347 | **0,780 / 0,338** | 0,310 / 0,334 (falha: pede ≥ 1,3×) |
| [9] o estilo muda o duelo | passa | passa | **passa** | falha |
| [5] coice no alvo, Leone / Pegasus (Δv, m/s) | 2,64 / 2,16 | 2,13 / 1,24 | 1,12 / 0,88 | 0,55 / 0,40 |
| [22] Libra × Leone, mediana (10 sementes) | 15,4 s | 16,1 s | 21,6 s | 28,0 s (pede ≥ 60) |
| [22] Pegasus × L-Drago, mediana | 29,0 s | 29,1 s | 29,4 s | 28,7 s |
| [23] Pegasus × L-Drago, vitórias | 95% | 93% | 94% | 95% |
| [21] saídas em 50 duelos | 19 | 17 | 20 | 21 |
| [2] ganho de giro com borracha (rad/s por choque) | −4,19 | −4,62 | −4,40 | −4,71 |
| bench Libra × Leone (`-n 20`) | Libra 70% · 13,2 s · 90% saída | 70% · 13,2 s · 95% saída | **50% · 19,0 s · 70% saída** | 70% · **92 s** · 25% saída |
| bench Pegasus × Leone (`-n 60`) | Pegasus 58% · 0,6 s · 98% saída | 60% · 0,6 s · 92% saída | **38% · 10,9 s · 50% saída** | 22% · 19,8 s · 23% saída |

Leitura:
- **O efeito é contínuo.** Quanto mais a normal fecha na radial, menor o coice por choque e mais longa a luta.
- **0,36 quase não muda nada.** Quase todos os choques decisivos já têm a normal a menos de 20° da radial.
- **0,18 é o ponto em que a luta muda** (Pegasus × Leone vai de 0,6 s com 98% de saídas para 11 s com 50%) sem
  apagar o efeito do flanco: o coice com giro igual continua 2,3× o do oposto.
- **0 apaga o flanco:** o coice com giro igual fica igual ao do oposto. É o smash e o upper que somem.
- **O 23 (Pegasus × L-Drago 95%) não muda com nenhum valor:** a vantagem vem de outra coisa.
- **O 22 (Libra × Leone "minutos") não fecha com nenhum valor** nos 10 duelos da fidelidade: 28 s com tan 0. O bench
  com tan 0 deu 92 s em 20 sementes; a diferença é a amostra pequena e os lançamentos de cada um.

### A tela do jogo com a opção (medida da sessão de gameplay, 05-10-2026)

Medida da sessão de gameplay (branch `claude-gameplay-batalhas`) num merge LOCAL da minha `2d520b6` com a branch dela,
sem push. Usa o `novaRodada` + `avancar`, com o preset Arcade (a tela, não a física pura), 10 beys e 45 pares × 3
sementes. Os números são dela; não os repeti.

| variante | mediana | saída da arena até 1,5 s do 1º choque | golpes | saída da arena no total | tombou |
|---|---|---|---|---|---|
| opção desligada | 10,8 s | 13% | 9 | 24% | 61% |
| tan 0,18 | 16,1 s | 1% | 13 | 3% | 76% |
| tan 0 | 17,0 s | 4% | 15 | 7% | 73% |
| 0,18 + `arcade.atracao.familia` (atração por forma de ponta, dela) | 19,9 s | 3% | 10 | 5% | 77% |
| CPU com Investida + 0,18 | 9,4 s | 13% | 10 | 27% | 57% |

- Por tipo, com 0,18: ataque × ataque 11 s, defesa × stamina 19 s, stamina × stamina 57 s (sem a opção: 9, 12 e 61 s).
- Com a CPU usando a Investida, o 0,18 tira o stamina das saídas da arena em massa: stamina × stamina cai de 89% para
  17% de saídas.
- **Custo para o jogo (leitura dela):** sem golpes ativos, as saídas da arena quase somem da tela (24% → 3%). O ataque
  perde a principal forma de vencer; com a Investida, voltam a 27%. É uma troca entre a física e o jogo, e a decisão é
  do dono: a física recomenda 0,18, e o jogo pode precisar que a Investida, ou outra regra do Arcade, devolva as saídas.

## 3. O que fica

- **Ligar a opção por padrão, e com qual valor, é decisão do dono.** Muda os replays, a âncora sem manifold e os
  cenários de semente fixa do Arcade (sessão de gameplay).
- **Comportamento 6 (upper e smash):** não existe na suíte de fidelidade (`tests/fidelidade` vai até o 23, sem o 6), e
  por isso não foi medido.

## Comandos

- Giro no tombo: script temporário com `rodarSolo` (9 beys × 10 sementes, em segundo plano).
- Fidelidade por variante: `npx vitest run -c vite.fidelidade.config.ts tests/fidelidade/duelo.fid.ts
  tests/fidelidade/giro.fid.ts tests/fidelidade/slice-duelo.fid.ts --maxWorkers=1`, uma worktree por variante, em
  paralelo (~45 min).
- Bench: `npm run bench -- flame-libra-t125es rock-leone-145wb -n 20` e `npm run bench -- storm-pegasus-105rf
  rock-leone-145wb -n 60`, na worktree de cada variante.
