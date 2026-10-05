<!-- claude---(revisao-total) -->
# Revisão total do simulador (05-10-2026)

Branch `revisao/total`, commit auditado `fa20f8c`: a junção de `claude-gameplay-batalhas` (gameplay e Arcade) com
`trilha/calibrar-pontas` (física e pontas). Nada foi consertado no código: este documento aponta e propõe.

**Método.**
- Li o núcleo do sim, o Arcade, o content, a bancada, a calibração e a fidelidade.
- Abri quatro frentes de auditoria em paralelo:
  - solver e contato;
  - Arcade e game design;
  - medidas e calibração;
  - determinismo e arquitetura.
- Cada achado marcado **[reproduzido]** eu rodei de novo nesta sessão. Os outros têm a prova citada, mas foram rodados
  só pela frente que os achou.
- Os scripts das provas ficaram fora do repositório, em `/tmp/claude-0/aud-*/` (máquina da nuvem, efêmera). Cada achado diz
  o que o script faz, para dar para refazer.
- As duas sessões anteriores (física e gameplay) responderam perguntas por mensagem. O que elas disseram foi tratado como
  dado a verificar.

**Estado do portão nesta junção:** **VERMELHO** (`npm run portao`, `fa20f8c`).
- tsc ok.
- vitest: 2 falhas, 1692 passam, 958 pulados.
- Vazão: 9 618 ticks/s, abaixo do piso de 10 000, com a máquina carregada (só aviso).

Detalhes em §2.7.

---

## 1. Resumo para o dono

Os achados mais graves, em linguagem simples:

1. **O choque entre beys acontece antes de eles se tocarem.** [reproduzido]
   - O sim "prevê" que os dentes vão se encostar no próximo passo e aplica o ricochete inteiro na hora, com os beys ainda
     a 2–3 mm um do outro.
   - A previsão usa a velocidade do giro (~7 m/s nos dentes), e não a velocidade com que a folga fecha (~0,3 m/s).
   - **Impacto no jogo:** é daí que vem a maior parte do "uma pancada tira 30–50% do giro". O tamanho do choque depende
     do passo de tempo, e não da física. Cortando o passo, a perda cai de 55% para ~22%.
   - **Tudo o que foi calibrado em cima do choque compensa um defeito numérico, e não física:**
     - o dano do Arcade, o `giroPancada` e o teto de força;
     - a normal limitada (`choqueNormalLimitada`).
   - A explicação aceita, "é o braço do flanco do dente", está incompleta.
2. **A calibração ajusta uma física que o jogo não roda.** [reproduzido nos logs]
   - As pontas foram calibradas na física pura. A tela liga o Arcade, que mexe no ar e na ponta.
   - Na tela, o mesmo bey sozinho dura outra coisa:
     - Libra: 265 s na bancada, 103 s na tela;
     - Pegasus: 57 s → 84 s;
     - L-Drago: 75 s → 46 s.
   - Stamina passa a durar só 1,2× o ataque, contra 4,6× na bancada.
   - **Impacto:** a identidade dos tipos, que a calibração construiu, se desfaz no jogo de verdade.
   - **Causa:** a âncora de "vida" do Arcade (`data/arcade.ts`) ficou congelada de antes da calibração e escala o ar
     0,85–4,1× (§3, G2).
3. **A batalha da tela não pode ser reproduzida nem verificada.** [reproduzido]
   - O replay não guarda a mesa (pós-rodada), o preset, o ajuste de atributos, o painel F nem os sliders ao vivo. E nada
     grava replay a partir da tela.
   - Dois comentários do código dizem o contrário.
   - A sessão de gameplay confirma: uma rodada que na tela durou 28 s acaba em ring-out em 1,3 s no Node, com a mesma
     semente.
   - **Impacto:** um bug visto na tela não vira caso de teste.
4. **O hash não vê 7 campos dos golpes.** [reproduzido]
   - Dois mundos com o mesmo hash (tick 51 e tick 1000) divergem depois.
   - **Impacto:** a bissecção por hash mente no dia em que os golpes forem ligados.
5. **A correção de penetração no chão cria energia.**
   - Ela empurra com até 1 m/s. Na Tornado Ridge, a ponta bola sobe o flanco e o "empurrão de correção" faz todo o
     trabalho: 75% da energia de translação, e o bey decola.
   - A frase que circula no projeto, "a energia não sobe além de 1e-6 por tick", está errada por 1 a 3 ordens de grandeza.
     A própria sessão de física confirmou que mediu um par só, com giros opostos, e só o máximo por tick.
6. **Os testes de fidelidade que passam não provam fidelidade.**
   - Dos 5 que passam:
     - o 21 é tautológico;
     - o 10 já vem do lado para onde o lançamento aponta;
     - o 9 passa por acaso em ~31% das vezes;
     - o 3 mede o mesmo choque inflado do item 1.
   - Os replays e a trava deixam mudar a física sem disparar nada:
     - raioGiro ×10 em 20 dos 46 beys: os 7 replays passam;
     - o Arcade inteiro mudado: os 7 replays passam.
7. **A ponta solta (ES, EDS, BD, EWD) é um mecanismo morto.**
   - Com os números de hoje, o limite do eixo nunca é atingido: 0% dos ticks.
   - A Libra com a ponta solta e com a ponta presa dá o mesmo resultado, até o último dígito.
   - **Impacto:** uma peça que deveria fazer diferença não faz.
8. **O calibrador para no primeiro valor que cai na faixa.**
   - Várias pontas ficaram coladas na borda, dentro do ruído: o Phantom Orion B:D está "dentro" por 0,7 s em 250 s.
   - Fora da amostra, o Fang Leone W2D cai abaixo do piso em 8 de 20 sementes.
9. **O portão está vermelho na junção, e um dos testes vermelhos mostra que o bug do ganho de giro continua.**
   - Sem `arcade.giro.teto`, o Storm parado ainda ganha giro sozinho: +0,47% em 1 s.
   - O teste exige "> 2%" e por isso falha. Ele testava o tamanho do bug numa trajetória caótica, e não a regra.

10. **No jogo padrão, ATK e DEF não decidem nada, e a defesa vence todo mundo.**
    - Com ATK = DEF = 1 para todos, a tabela de vitórias por tipo não muda: ataque > stamina fica em 70% e defesa > ataque
      fica em 79%.
    - O triângulo não fecha: stamina > defesa em só 13%. Kreis Cygnus fica em 62-7 e Flame Sagittario em 12-58.
    - A causa principal (§3, G2) é uma referência de "vida" congelada de antes da calibração das pontas. Ela faz a perda da
      ponta saturar e o ar do Arcade ficar 0,85–4,1× mais forte, em vez de 0,6×. É o mesmo mecanismo do item 2.
    - O vencedor de cada semente é quase sorteio: mudar a atração em 0,5% troca o vencedor em 22 de 60 rodadas. Balanço
      tirado de 1 a 3 sementes por par não vale.

---

## 2. Lista completa

### 2.1 Física

#### F1. CRÍTICO: choque bey × bey disparado à distância (quique especulativo com a velocidade do giro) [reproduzido]

**Onde.**
- `src/sim/preparar.ts:112`: `quique > 0 && vn0 * dt < k.profundidade ? quique : k.profundidade / dt`.
- `vn0` é a velocidade relativa dos **pontos materiais** no ponto amostrado (`velocidadeRelativa`, com ω×r). Num ponto
  especulativo do par bey × bey, esse ponto está no ar, a 2–6 mm da superfície do outro.
- O CCD de `src/sim/contato-beys.ts:62,85` varre só a rotação de A. A profundidade (linha 91) é a do raio atual.

**Mecanismo.**
- Na normal de um flanco, ω×r dos dois beys projetado dá ~3,5–3,9 m/s de cada lado (fase 0 do caso abaixo): vn0 = −7,60 m/s.
- A folga real fecha a 0,1–0,3 m/s.
- O teste `vn0·dt < profundidade` (−3,8 mm < −3 mm) "prevê" que a folga fecha no tick. Por isso o solver aplica já o
  quique de Newton (−e·vn0), com os beys separados.
- A rotação não fecha a folga: o ponto material de A naquele lugar anda numa circunferência em torno do eixo de A. Só fecha
  se o dente chegar, e quem diz isso é a geometria, não a velocidade do ponto.

**Prova 1 [reproduzido].** Dois beys em pé em chão plano, a 576 rad/s, aproximando a 0,3 m/s, com 12 fases da roda.
- Script `fantasma.ts storm-pegasus-105rf rock-leone-145wb 0.3 12 2000`.
- Em 12 de 12 fases, no tick do 1º impulso, a distância entre os centros menos a soma dos **raios máximos** é de
  +1,8 a +2,8 mm. Não há ângulo em que os contornos se toquem, e a 0,3 m/s eles fecham só 0,15 mm por tick.
- Mesmo assim jn = 0,11–0,18 N·s, e A perde **24% a 81% do giro nesse único tick**.
- Profundidade entregue ao solver: −2,2 a −6,0 mm.

**Prova 2 (frente do solver).** Choque controlado, 24 fases, vRel = 1 m/s, perda de giro de A 40 ms depois:

| dt | 1/2000 | 1/4000 | 1/8000 | 1/16000 | 1/32000 | 1/64000 |
|---|---|---|---|---|---|---|
| perda de giro | 55% | 61% | 60% | 27% | 24% | 22% |
| Δv de A | 4,4 m/s | 4,7 | 4,8 | 3,0 | 2,6 | 2,6 |

- Controle: com o giro a 20 rad/s, a mesma cena converge (45%, 45%, 45%, 45%). O defeito é do giro.
- Contrafactual sem o quique especulativo (uma linha mudada numa cópia): no duelo Storm Pegasus × Rock Leone no BB-10,
  20 sementes, a perda em 20 ms fica estável em dt (27%, 22,5%, 24,5%). Com o quique, ela sobe com dt (35,8% → 43,1% →
  48,6%). O 1º impulso sai sem toque real em 16/18, 18/19 e 14/19 sementes.

**Por que é catastrófico.**
- O choque é o evento central do jogo. Hoje o resultado dele é o erro de discretização e a fase sorteada.
- Tudo o que foi ajustado por cima, no Arcade e nas opções de normal limitada, está compensando isso.
- A física não converge: dobrar a frequência muda a resposta em ±10 pontos percentuais, e o valor convergido é 2,5× menor.

**Crítica ao "já sabido".** "A normal no flanco funciona como alavanca" é verdade para corpos rígidos, mas explica só uma
parte. Uma conta de bolso com o flanco a 30°, e = 0,5 e k ≈ 17 mm dá ~45% para um impacto **dente contra dente real**.
- O problema é que hoje esse impacto acontece **sem o dente chegar**, em quase todo primeiro contato.
- A opção `choqueNormalLimitada` diminui o sintoma (menos componente de giro em vn0), mas não a causa.
- A `choqueNormalPorForca` (sessão de física, fidelidade 6/16) mistura a normal com a velocidade dos centros. É um
  remendo não físico: a normal de uma superfície não depende da velocidade do impacto.

**Correção proposta.**
1. No par bey × bey, **não usar o atalho de quique especulativo**: alvo = profundidade/dt, sem `quique`. O quique fica
   para quando o ponto já penetra (é o que o Box2D faz).
2. Melhor ainda, prever a folga pela geometria varrida dos dois beys, e não por ω×r de um ponto no ar:
   - aplicar o CCD também à rotação de P;
   - usar como alvo a taxa de fechamento da folga geométrica medida em dois instantes.
3. Depois, **medir de novo** antes de mexer em mais nada:
   - a perda por choque, em dt de 1/2000 a 1/16000;
   - a fidelidade;
   - a duração na tela.
   Só então decidir se `choqueNormalLimitada`, `giroPancada` e o dano ainda fazem sentido. Regenerar os replays.

#### F2. ALTO: a correção de Baumgarte no chão cria energia (teto de 1 m/s)

**Onde.**
- `src/sim/preparar.ts:111`: `max(quique, min(CORRECAO_MAXIMA = 1 m/s, (β/dt)·(prof − FOLGA)))` nos contatos sem
  `correcaoNaPosicao`, que são ponta × chão e roda × chão.
- Esses contatos não têm especulativo: só existem penetrando. Num chão curvo, como a crista ou a parede, a penetração
  cresce e volta como velocidade.

**Medida (frente do solver; réplica do solver conferida bit a bit contra o real, 0 divergências em 1,6 milhão de ticks).**
- **Solos** (46 beys × 3 sementes): a maior subida de E total num tick é +9,4e-6 J (6,4e-6 relativo). A maior injeção
  do Baumgarte num tick é 1,18e-4 J.
- **Duelos** (46 pares × 2 sementes):
  - E total sobe +3,6e-4 J num tick (~4e-4 relativo), Vulcan Horuseus × Wing Pegasis, semente 1, tick 3469: a roda entra
    1,5–2,2 mm na parede com alvo de 0,6–0,86 m/s;
  - a maior injeção é 1,78e-3 J num tick;
  - o bloco do manifold da roda também injeta (+2e-4 J).
- **Caso anatômico:** a ponta bola sobe o flanco da Tornado Ridge, e sem o Baumgarte o contato não daria impulso nenhum.
  O Baumgarte faz todo o trabalho: 7,8e-4 J em 10 ticks, 75% da energia de translação. O bey decola (vy de 0,03 para
  0,19 m/s).
- **Janelas:** em janelas de 5, 20 e 100 ms a energia total nunca sobe, porque a ponta e o ar dissipam mais. A criação é
  local, mas troca giro por pulo e por velocidade, justamente na crista e na parede.

**Por que é grave.**
- Ponta que decola da crista e roda que ricocheteia na parede são parte do "auto-KO" e das saídas.
- A afirmação "a energia não sobe além de ~1e-6" sustentou decisões e está errada. A sessão de física confirmou que mediu
  um par só, com giros opostos, olhando só o máximo por tick.

**Correção proposta.**
- Contato especulativo também na ponta e na roda × chão.
- Ou correção de penetração na posição (como no bey × bey) com o teto de velocidade bem menor (≤ 0,05 m/s).
- Ou split impulse (pseudovelocidade que corrige a posição sem entrar em v).

#### F3. MÉDIO: a normal da grade não é o gradiente da altura que mede a penetração

**Onde.** `src/sim/chao-grade.ts`: a altura é bilinear, e a normal é a bilinear dos gradientes centrais.

**Medida.** 400 mil pontos do BB-10. Em faces de 45° ou mais, o desvio entre `normal()` e o gradiente de `altura()` tem
mediana de 1,6°, p95 de 9° e máximo de 29°.

**Por que importa.** O corpo desliza no plano de uma normal e penetra outra superfície, e quem fecha a diferença é o
Baumgarte (F2).

**Proposta.** Normal = gradiente exato da bilinear na célula, como já foi feito para a crista analítica.

#### F4. MÉDIO: o contato macio nunca foi testado de fato

`data/fisica.ts` ("a mola não muda o choque") e `calibrar-pontas-estado.md` citam o contato macio como testado e
descartado. Mas o plano `docs/superpowers/plans/2026-10-02-f2b-ligar.md:171-175` registra o motivo: o especulativo rígido
segura em s/h, a borracha para antes de comprimir, e **a mola nunca age**. Aquele teste mediu o especulativo, não a
maciez. A sessão de física concordou e corrigiu as notas dela.

**Proposta.** Reavaliar o contato macio depois de F1, porque o mesmo atalho especulativo é o que o desliga.

#### F5. MÉDIO: `crista-segura.ts` cria momento angular orbital (opção desligada)

**Onde.** `src/sim/crista-segura.ts:44`: a velocidade radial vira tangencial com |v| igual.

**Medida.** A energia se conserva, exata. Mas o momento angular em torno do centro do estádio sobe 26,5% em 20 ms (Mercury
85XF na faixa).

**Por que é grave.** Uma parede real só empurra na radial: ela tira a radial e conserva o momento angular. Esta regra
acelera a órbita de quem chega devagar.

**Proposta.** Refletir ou zerar só a radial, aceitando perder energia, ou modelar a crista como geometria (ela já existe
analítica em `src/core/ressalto.ts`).

#### F6. BAIXO

- `tests/sim/giroscopio.test.ts` usa `Math.abs` e não confere o sentido da precessão. A física está certa (1,297 contra
  1,301 rad/s, no mesmo sentido do giro), mas o portão não pegaria um sinal trocado.
- Lançamento inclinado com `alturaQueda` 0: a borda da ponta plana nasce dentro do chão, e o Baumgarte a joga para cima.
  Só afeta cenas montadas à mão.
- `aplicarArrasto` (`contato-chao.ts:39-45`) escala o L inteiro por I3, inclusive a parte transversal. O efeito é pequeno.

**Conferido e correto.**
- Conservação no bey × bey: momento linear e angular em torno de um ponto fixo variam < 5e-17 em 315 ticks de choque.
- Sinais (normal de b para a, −J em b).
- Rotação livre exata.
- A ponta plana anda no sentido certo.
- Contensou com unidades consistentes.
- Ar de Cochran: 3,2–3,6 rad/s² a 576 rad/s.
- Túnel bey × bey raro (o problema do CCD é o oposto: contato fantasma).

### 2.2 Medidas que mentem

#### M1. CRÍTICO: a calibração não vale para a tela [reproduzido nos logs]

**Onde.**
- Bancada e calibração: `src/tools/bancada/duelo.ts:91` (duelo) e `:124` (solo), `criarMundo` sem `arcade` nem `posRodada`.
- Tela: `src/tools/visao/batalha.ts:107-111`, com o Arcade e `comArcade` (o ar e a ponta de cada lado vêm multiplicados
  pelo STA e por `giro.ar`/`giro.ponta` = 0,6).

**Medida.** O mesmo bey sozinho, sementes 1–10, o mesmo lançamento:

| bey | bancada (calibrado) | tela | tela ÷ bancada | fim na tela |
|---|---|---|---|---|
| Storm Pegasus 105RF | 57,3 s | 84,3 s | 1,47 | sem giro (fora da faixa de borracha, 20–69 s) |
| Meteo L-Drago LW105LF | 74,8 s | 45,7 s | 0,61 | misto |
| Rock Leone 145WB | 212,7 s | 135,9 s | 0,64 | tombou 8/10 |
| Flame Libra T125ES | 265,4 s | 103,0 s | 0,39 | **tombou 10/10** |

- Na bancada, stamina > defesa > ataque, e a stamina dura 4,6× o ataque.
- Na tela, a ordem é Leone > Libra > Pegasus > L-Drago, e a stamina dura 1,2× o ataque.
- "Stamina > defesa" e "plástico > borracha" se invertem.
- A Libra (stamina) **tomba** na tela em 10 de 10. Isso combina com o eixo firme do Arcade, que gasta ~5× mais giro na
  ponta (já sabido), mas com uma consequência que ninguém mediu: ele derruba justamente o tipo que devia durar mais.

**Por que é crítico.** A hora de calibração foi gasta numa física que o dono não joga. Nenhum teste mede o tempo solo
com o preset da tela.

**Proposta.**
- Ou o Arcade padrão não mexe na perda passiva (ar e ponta a 1, sem eixo firme), e a calibração vale.
- Ou a calibração roda com o preset da tela.
- E um teste guarda a ordem dos tipos na tela.

#### M2. ALTO: os 5 comportamentos de fidelidade que passam não provam fidelidade

Fidelidade rodada nesta sessão pela frente de medidas: 5 de 16, como se sabia.

- **21** ("o duelo acaba antes de 300 s"): é tautológico.
  - `rodarDuelo` (`src/tools/bancada/duelo.ts:95-97`) encerra no 1º `parou`/`saiu`, e o par para sozinho em 57 e 75 s.
  - O teste passa com qualquer física e não confere o placar, que é o que a §7.21 pede.
- **10** (o bey orbita no sentido do giro): a direção do lançamento já sai do sentido do giro (`lancamentos.ts:30`).
  Com o lançamento invertido, a L-Drago segue o lançamento em 2 de 5 sementes.
- **9** (o estilo do lançamento): o critério tem um "OU", e o estilo `fraco` encurta por definição. Só a parte do ring
  out, sem efeito nenhum do estilo, passa por acaso em ~31% das vezes (binomial, n = 30).
- **3** (o coice com giro igual é maior): mede o choque inflado de F1.
- O 10 do duelo passa por 10 pontos (80% contra 70%) e pode virar trocando as sementes.

Os 11 que falham estão longe do limite. Exemplos:
- [22] Libra × Leone dura 15,4 s, com limite de 60 s.
- [23] Pegasus vence 95%, com faixa de 25–75%.
- [15] O choque **desce** 0,62 mm quando a roda sobe 4 mm. Isso indica que muitos "choques" contados não são roda contra
  roda; com F1, os choques à distância são a explicação mais provável.

**Proposta.**
- Reescrever o 21 para conferir o placar.
- No 10, lançar também no sentido oposto e exigir o giro.
- Tirar o "OU" do 9.
- Rodar a fidelidade de novo depois de F1.

#### M3. ALTO: a ponta solta é um mecanismo morto, e o teste 16 mede o `min()` do código

**Onde.** `src/sim/ponta-solta.ts`: o torque é `min(μ·N·raioGiro, μi·N·raioInterno)`.

**Medida.** O eixo nunca limita: 0% de 41 534 ticks.

| ponta | μ·raioGiro | μi·raioInterno |
|---|---|---|
| es | 0,0050 mm | 0,175 mm |
| eds | 0,0142 mm | 0,175 mm |
| bd | 0,0237 mm | 0,245 mm |
| ewd | 0,0156 mm | 0,083 mm |

- A Libra com a ponta solta e com a ponta presa dá números idênticos (531 → 469 rad/s).
- A calibração baixou o raioGiro da stamina de 3× a 9× e afastou ainda mais os dois termos.

**Proposta.** Ou o `raioInterno` e o μi saem de medida, ou o mecanismo sai do código. Um modelo que nunca age e um teste
que mede o próprio `min` só dão falsa confiança.

#### M4. ALTO: o calibrador para no primeiro ponto dentro da faixa

**Onde.** `src/tools/calibrar/busca-faixa.ts:43`: `if (valor >= alvo.min && valor <= alvo.max) return fim('dentro')`.

**Números.**
- 11 das 35 pontas não mudaram: o valor de partida já caía na faixa.
- Stamina: 250,7–273 s, todos nos primeiros 18% da faixa de 250–380 s.
- Fora da amostra (sementes 11–20):

| bey | sementes 1–10 | sementes 11–20 | observação |
|---|---|---|---|
| Phantom Orion B:D | 250,7 s (dentro por 0,3%) | 270,8 s | é bimodal: 10 de 20 sementes em 247–251 s, as outras em 280–301 s |
| Fang Leone W2D | — | — | 8 de 20 sementes abaixo do piso; o IC da mediana, [141, 157] s, cruza o piso de 150 s |
| Pegasus | 57,3 s | 50,9 s | −11% |

- O próprio `calibrar:ruido` estima ±15% para a mediana de 10 sementes.

**Proposta.**
- Mirar o centro da faixa (ou o alvo pontual), e não a borda.
- Confirmar numa 2ª amostra de sementes.
- Reportar o IC da mediana.

#### M5. ALTO: os replays e a trava da fidelidade deixam mudar a física sem disparar nada

- **Replays:**
  - Mudando em memória `arcade.giro.ponta` e `arcade.giro.ar` de 0,6 para 0,2 e o dano de 500 para 3000: os 7 replays
    passam. O replay do Arcade traz as regras resolvidas no próprio JSON (`src/tools/replay.ts`), então mudar o
    `compilarArcade`, os atributos ou o tuning não muda nenhum replay.
  - Com o raioGiro ×10 nas pontas de 20 dos 46 beys, os 7 replays passam: eles só cobrem rf, lf, wb e es.
  - Os replays duram 10–30 s e nunca chegam ao fim de vida, à crista com o bey lento, à pós-rodada nem a outro dt.
- **Trava** (`src/tools/node/travar-fidelidade.ts`): guarda o hash só de `tests/fidelidade/*.ts`. Ficam de fora:
  - `src/tools/bancada/lancamentos.ts` (os testes 9–12 dependem dele);
  - o teto de 300 s de `duelo.ts` (que define o 21);
  - `src/game/placar.ts`, `data/regras.ts`;
  - o `include` de `vite.fidelidade.config.ts`.
- A fidelidade não roda no portão.

**Proposta.**
- Incluir na trava os arquivos de que os `.fid.ts` dependem.
- Um replay por família de ponta, chegando ao fim de vida.
- Um replay da tela com o preset padrão (ver A1).

#### M6. MÉDIO

- **Fontes dos alvos.** Só 2 números do calibrador têm fonte real. Borracha 20–69 s: dois relatos de fórum que discordam
  3×. Bola: um Leone ≈ 250 s, com outro track. O resto é design. A faixa de stamina (250–380 s) é plausível (relatos de
  4–7 min para o B:D).
- **Oráculo** (`oraculo/`): é independente (MuJoCo e Python), mas testa o choque **central**, em que o flanco e o defeito
  F1 não aparecem. No Contensou, a comparação real é `it.todo`. Só a precessão compara de fato (±1%).
- **O portão analítico do ar** compara o modelo com a solução da própria equação: prova o integrador, não a física.
  Nenhum portão cobre o choque de flanco nem a convergência em dt. Proposta: um portão que roda o mesmo choque a 1/2000
  e 1/8000 e exige que concordem.
- **O "16" são 15 comportamentos:** o 10 aparece duas vezes. O 4 (stamina gira mais que ataque) virou alvo da calibração
  e não pode mais falhar como previsão (regra 3 do `docs/agentes/LEIA-ME.md`).
- **Fidelidade como alvo.** A sessão de física escolhe entre opções pelo placar da fidelidade ("0,18 não quebra nenhum",
  "com `choqueNormalPorForca`, 6/16"). A regra 3 diz: "comportamento de fidelidade é previsão, nunca alvo". Comparar
  variantes pela fidelidade é tuning contra ela.

### 2.3 Determinismo e reprodução

#### D1. CRÍTICO: o replay não reproduz a tela, e nada grava replay a partir dela [reproduzido]

**Onde.**
- `src/tools/replay.ts:23-45`: o formato não tem `posRodada` (mesa), `ConfigContato` nem perfil.
- `src/tools/visao/batalha.ts:111`: a tela sempre liga a mesa no BB-10.
- Nenhum arquivo de `src/tools/visao` escreve um `Replay`.

**Prova.** Um replay com as mesmas entradas da rodada da tela dá outro hash já no tick 0, em 6 de 6 sementes. O estado
diverge no tick seguinte a um `saiu`: na tela o bey segue ativo, no replay congela.

**O que muda a física da tela sem ir a lugar reproduzível:**
- do `localStorage`: o preset guardado, o "Realista custom", o ajuste de atributos e o painel F;
- `ajustes-salvos.json`;
- os sliders ao vivo do F1 e da janela J;
- a CPU e o teclado.

**Comentários falsos:**
- `src/tools/visao/forca-rodada.ts:5`: "os comandos entram no replay";
- `batalha.ts:52`: "a mesma semente repete a partida".

**Proposta.** Gravar um replay de toda rodada da tela, com tudo resolvido: regras, mesa, specs efetivas e comandos da
CPU e do jogador. Um botão "salvar esta rodada" faz o bug da tela virar teste.

#### D2. ALTO: 7 campos da janela de golpe fora do `hashMundo` [reproduzido]

**Onde.** `src/sim/arcade-golpes.ts:111-114` (`numerosGolpes`): entram golpe, início, fim, tocou, ataque, defesa e teto.
Ficam de fora:
- `coice`
- `atrito`
- `giroPonta`
- `devolve`
- `perfeitoTicks`
- `perfeitoMult`
- `ateContato`

**Prova.** Dois mundos que diferem só em `coice` e `devolve` de um bloqueio no tick 50:
- hash igual no tick 51 (`4c292b27`) e no tick 1000 (`ffb7c183`);
- divergem a partir do tick 2000.

**Proposta.** Pôr os 7 campos no hash, com marcador, para não mudar os replays sem golpe.

#### D3. ALTO: a crista que segura (regra de jogo) entra pela `Arena`, fora das `RegrasArcade` e do hash

**Onde.**
- `data/fisica.ts` declara `cristaSegura` e `paradoSegue` como "regra de jogo".
- `src/content/compilar-arena.ts` põe a crista na `Arena`, que **todo** consumidor compila: bancada, calibração,
  fidelidade, replays e oráculo.
- `src/sim/mesa.ts:55-60` não põe `paradoSegue` no hash.

**Por que é grave.** Ligar a opção, como o guia `docs/agentes/nuvem/teste-local-fisica.md` ensina, muda a calibração e a
fidelidade sem deixar marca no hash. A política "regra de jogo só na batalha" fica dupla.

#### D4. MÉDIO

- A página de determinismo do navegador só roda 6 replays (o `sem-manifold` fica de fora). Ela é manual e fica fora do
  portão.
- O teste sem-transcendentais não cobre `src/game` nem `data/`, e não pega `Math.random` nem alias de `Math`. Hoje está
  limpo; o risco é latente.
- A fila de comandos nunca é podada: `mundo.ts:124` filtra a fila inteira a cada tick (1,8 ms por tick com 100 mil
  comandos).
- O hash é FNV de 32 bits.

### 2.4 Arquitetura e manutenção

- **A1. O limite de 200 linhas é burlado.**
  - 10 arquivos parados em 199 linhas.
  - 690 linhas com mais de 200 colunas em 313 arquivos; `src/content/parametros.ts:47` tem 1 769 colunas.
  - A 140 colunas por linha, 16 arquivos passariam de 200.
  - O conflito do merge `fa20f8c` caiu numa dessas linhas.
  - O teste de fronteiras devia limitar as colunas também.
- **A2. 21% do `src/sim` é regra de jogo.** São 1 069 de 5 047 linhas: os 12 `arcade-*.ts`, `crista-segura.ts` e
  `mesa.ts`, e o contrato de comandos tem os nomes dos golpes. "O sim não conhece o jogo" é falso na prática.
  - Proposta: as regras viram ganchos (antes/depois do solver) declarados pelo sim e implementados fora dele.
- **A3. O teste de fronteiras deixa passar** `import()` com template ou variável, `new URL`, `import.meta.glob` e
  `/// reference`. Hoje nenhum import viola a tabela. A doc diz que o content só importa 3 contratos do sim, mas o teste
  permite também `sim/arcade.ts`.
- **A4. 43 opções desligadas, sem combinação testada:**
  - 5 em `fisica.ts`;
  - 22 no tuning do Arcade;
  - 11 nos controles;
  - 2 na config de contato;
  - 3 parâmetros de URL.

  Com os golpes desligados, `src/game` (16 arquivos, 743 linhas) fica inerte no jogo padrão.
- **A5. Fonte de verdade duplicada:**
  - o giro do lançador é resolvido em 9 lugares, com reserva de 500 ou 576;
  - há duas `comandosDeLancamento`, uma da tela e outra da bancada;
  - `GIRO_TOMBO_KO` existe só no calibrador (o placar conta todo tombo igual);
  - o mundo é montado de 4 jeitos;
  - números de jogo moram em constantes do sim (`OMEGA_REF`, `PERTO`, `TETO` da pressão...), fora de `data/` e do
    catálogo.
- **A6. O merge quebrou em silêncio o modelo 0 de atributos.** Com o ar 1, os 46 beys ficam acima do teto de vida, e o
  STA do modelo 0 dá 1,600 para todos. O padrão é o v3, então a tela não sente, mas o teste "Diablo com STA no teto" é
  sintoma disso.
- **A7. Docs atrasadas:** `data/tuning/LEIA-ME.md` lista 3 de 9 arquivos e descreve uma pasta `perfis/` que não existe.
- **A8. Código morto:**
  - 11 exports sem uso;
  - 110 só usados por testes;
  - 65 de 160 scripts de diagnóstico soltos no `package.json`.

### 2.5 Arcade e game design

Está em §3, depois desta lista, por ser mais longo.

### 2.6 Hipóteses (sem prova)

- Mesmo convergido, o quique de Newton numa velocidade normal dominada pelo giro tira ~22% do giro a 1 m/s. Não
  comparei com nenhuma medida real de bey.
- O teto de 60° na normal (`contorno.ts`, `INCLINACAO_MAXIMA`) dá impulso vertical espúrio no degrau entre faixas.
- O centro de pressão da ponta plana usa N = m·g durante o choque.
- A divergência tela × Node do caso do dono (semente 153359) vem dos estados fora do replay (D1). Não isolei qual.
- O balanço do Arcade (dano 500, teto 0,2) foi medido com o ar antigo (4,5) e não foi refeito depois da junção.

### 2.7 O portão nesta junção

`npm run portao` em `fa20f8c`: **vermelho**.

1. `tests/tools/selecao-atributos.test.ts`, "Diablo com DEF e STA no teto": o STA do Diablo dá 1,07 (o teste pede 1,6).
   Já sabido; a causa é a estabilidade da x-d, ligada ao raioGiro (ver `calibrar-pontas-estado.md`, decisão 2).
2. `tests/tools/teto-devolucao.test.ts`, "o caso do dono": sem o teto, o Storm ganha +0,47% de giro em 1 s; o teste pede
   > 2%.
   - Com a física das pontas, a trajetória caótica (semente 8, 22,6–23,6 s) mudou.
   - **O defeito continua**: o bey parado ganha giro sem contato.
   - O teste falha porque mede o *tamanho* do bug numa trajetória, e não a regra.
   - Proposta: testar a propriedade ("sem teto, a devolução pode passar do |L| do começo do passo; com teto, nunca") num
     cenário controlado, e não numa trajetória de 22 s.
3. Os 958 pulados são todos de `tests/pipeline/*`, que precisam do acervo de malhas (só existe no PC do dono). Na nuvem,
   nenhum portão confere que `data/*.gerado.ts` bate com as malhas. Isso é aceitável, mas o portão verde da nuvem não
   cobre o pipeline.

---

## 3. Arcade e game design

**Base.** Preset padrão da tela: `data/tuning/arcade.ts` sem preset, atributos v3, golpes desligados.
- As rodadas rodam com `novaRodada` + `avancar` de `src/tools/visao/batalha.ts`, por uma cópia instrumentada do `passo()`
  cujo `hashMundo` bate bit a bit com o original.
- São 280 rodadas: 8 beys (2 por tipo) × os dois lados × 5 sementes.
- As variantes rodam com os 4 beys de referência, 60 rodadas cada.

#### G1. CRÍTICO: no padrão (v3), ATK e DEF não decidem nada, e a aceitação do dono só passa no modelo 0

- `tests/sim/arcade-jogo.test.ts:15` ("o Libra perde ≥ 2× o giro do Pegasus no mesmo choque") fixa o **modelo 0**.
  No v3, o padrão da tela, a razão fica em 0,96–1,07×.
- Nas batalhas, a perda do defensor dividida pela do Storm tem mediana 1,00 contra stamina e 0,89 contra defesa. Nenhuma
  das 60 rodadas chega a 2×.
- Com ATK = DEF = 1 para todos, a tabela de vitórias por tipo fica igual (ataque > stamina 70% → 70%; defesa > ataque
  79% → 80%; Kreis Cygnus 62-7 → 62-8).
- 12 arquivos de teste do Arcade fixam o modelo 0. O v3 só tem testes de contrato. Por isso G1 e G2 passam no `npm test`.

**Proposta.**
- Os testes de aceitação do Arcade rodam no modelo padrão.
- Decidir se o v3 deve fazer ATK/DEF pesar no choque. Se não, os atributos são só cosméticos e a ficha da seleção mente.

#### G2. CRÍTICO: a perda passiva usa uma referência congelada de antes da calibração das pontas

**Onde.**
- `src/content/atributos-status.ts:47`: `pas = vida / ancora.sta.mediana / STA`.
- `data/arcade.ts:175`: `medianaSta` = 33,07 s, "catálogo de 46 beys, 04-10-2026".

**Mecanismo.**
- Depois da calibração (ar 4,5 → 1), a vida bruta do elenco foi para 45–200 s (mediana ~121 s), e `pas` vai a 1,4–6,8.
- Ponta: `src/sim/arcade-contatos.ts:51` faz `min(1, giroPonta · pas · ...)`. Em 44 de 46 beys o fator **satura em 1**:
  - `giro.ponta = 0,6` e o STA não agem;
  - a devolução da ponta mede 0,0% nas 280 rodadas;
  - o Desvio (`giroPonta` 0,5) satura do mesmo jeito.
- Ar: `src/content/compilar-arcade.ts:137` multiplica o `ar.c` por `escalaAr · pas` **sem teto**. O arrasto vai a
  0,85–4,1× a física, em vez dos 0,6× pretendidos.
- Giro aos 20 s, sozinho no estádio (rad/s):

| bey | física pura | tela |
|---|---|---|
| Libra | 472 | 408 |
| Leone | 455 | 389 |
| Dark Wolf | 475 | 397 |
| Storm | 221 | 312 |

- O botão "STA" faz o contrário do nome: quem tem mais vida bruta ganha mais arrasto.

**Por que é crítico.**
- Explica a inversão de M1: a tela desfaz a calibração.
- O `docs/agentes/diagnostico-batalhas.md` diz que o v3 não usa a vida, o que é falso.
- O bug conhecido da devolução da ponta (o giro que sobe) está só **mascarado** pela saturação. Ele volta quando a
  referência for corrigida.
- É o mesmo tipo de defeito que A6 (`medianaSta` do modelo 0): âncoras "congeladas" em `data/arcade.ts` sem teste que
  falhe quando a física muda.

**Proposta.**
- Recalcular as âncoras a partir do elenco, na compilação, ou ter um teste que confere a âncora contra a mediana atual.
- Pôr um teto em `pas` no ar.
- Depois disso, ligar `arcade.giro.teto`, senão o ganho de giro volta.

#### G3. ALTO: o vencedor de cada semente é caótico

- Mudar a atração em 0,5% (0,02 → 0,0201 N) mantém o mesmo vencedor em só 38 de 60 rodadas.
- Tirar uma regra inteira dá números parecidos: amortecimento 35/60, atributos 38/60, atração 36/60, devolução 39/60.
- Toda conclusão de balanço tirada de 1 a 3 sementes por par (as tabelas de `docs/agentes/nuvem/*-resultado.md`, os
  "3 × 0" da série) é ruído. Balanço se mede por taxa, com dezenas de sementes e IC.

#### G4. ALTO: o triângulo não fecha, e a defesa domina

- Ataque > stamina 70%, defesa > ataque 79%, mas **stamina > defesa só 13%**.
- Por bey: Kreis Cygnus 62-7, Flame Sagittario 12-58.
- Stamina × stamina dura 75 s de mediana, e todas as 10 rodadas passam de 60 s (um empate arrastado).
- Nem ATK = DEF = 1 nem a perda passiva sem o fator recuperam o stamina.
- Hipótese: a dominância vem da massa e da ponta da defesa, ou do eixo firme (G6) derrubando o stamina (a Libra tomba
  10 de 10 na tela, M1). Não foi separado.

#### G5. ALTO: a devolução e o dano se anulam

A devolução da pancada repõe 42% da perda física do choque, e o dano extra tira mais 36%: o líquido fica em **94% da
física**. Duas regras com nomes opostos, uma em cima da outra, e o jogo continua quase na física, que tem o choque inflado
de F1.

**Proposta.** Uma regra só para o custo do choque, como pedia a §2 do `gameplay-v2-design.md` ("uma definição só"),
medida depois de F1.

#### G6. ALTO: o eixo firme (`alinhar`) decide como a rodada acaba e enche a barra de HP

`src/sim/arcade-estabilidade.ts:77`.

| fim | com | sem |
|---|---|---|
| tombou | 72% | 32% |
| sem giro | 10% | 57% |

- O eixo firme soma +3,8% do giro de lançamento por bey e por rodada, sem energia nova (ela até cai). O giro em torno do
  eixo sobe porque o eixo vai para o L, e a **barra de HP sobe sozinha**.
- Junto com o "gasta ~5× mais giro na ponta" (já sabido): o eixo firme é hoje a regra que mais define o jogo, e entrou
  para resolver o cambaleio visual.

**Proposta.** Medir a rodada sem ele, e com a correção de F1 e F2 (o cambaleio pode vir em parte dos choques fantasma e
do Baumgarte). A firmeza (`firmar`) é inofensiva em energia (0,0000 J).

#### G7. MÉDIO: a rodada acaba por desgaste e o fim é pouco legível

- Duração: p50 12,6 s (p25–p75 8,2–28,3); 10% antes de 5 s. A meta da gameplay-v2 é ~25 s.
- Fins: tombou 66%, sem giro 18%, saiu 16%.
- Giro no fim: vencedor com 16%, perdedor com 6%.
- Auto-KO (perdedor sem contato há mais de 1 s): 14%.
- O lado da arena não pesa (129 × 149, sem significância).
- Com a CPU usando a Investida: mediana de 4,5 s, 58% antes de 5 s e 63% de ring out. Uma rodada de 4 s é curta demais
  para um jogo de luta.

#### G8. MÉDIO: toggles que não fazem nada no padrão

- No v3: `status.modelo`, `staRelativa` e `formulaTipo` só mudam o hash.
- O triângulo ligado no modelo 0 não muda nada (a perda do Libra fica 62,54 → 62,54). Ele só lê a velocidade de antes do
  choque com v3 ou com golpe aberto.
- `giro.teto` hoje não tem efeito, porque a ponta satura (G2).

#### G9. BAIXO (opções desligadas, para quando forem ligadas)

- O Especial não gasta a barra e pode ser encadeado com a Investida.
- O Coice multiplica todo o Δv do tick, inclusive parede e chão: acima de 1 cria energia, e o Bloqueio quebra a
  conservação do momento.
- A teleguiada, o toque e o Inclinar dão velocidade sem custo de giro.
- No relógio, a folga de 3% do desempate é menor que o giro somado pelo eixo firme (G6). Um tempo abaixo de 0,2 s dá
  empate sempre.
- A atração não cria energia relevante (0,0013 J por bey por rodada), mas dá o ritmo: sem ela, a mediana vai a 20 s e o
  p75 a 61 s.

#### Conferido e correto

- Placar: dois eliminados no mesmo tick dão empate (2 de 280), e quem sai sozinho perde.
- Custos de giro dos golpes: a Investida custa 1% e o Bloqueio 4%; o Desvio tem custo 0 de propósito.

---

## 4. Ordem sugerida de conserto

1. **F1** (choque especulativo), atrás de opção, com um portão de convergência em dt. Medir de novo a perda por choque,
   a fidelidade e a tela.
2. **G2** (âncoras do Arcade) e **M1** (calibração × tela): decidir se o Arcade mexe na perda passiva. Se mexer, a
   calibração roda com ele.
3. **D1** (replay da tela) e **D2** (hash dos golpes), antes de ligar qualquer golpe.
4. **F2** (Baumgarte no chão), depois **F3** (normal da grade).
5. Rever as opções em cima do choque (`choqueNormalLimitada`, `choqueNormalPorForca`, dano, devolução, eixo firme) com F1
   já corrigido. Várias devem sobrar.
6. Testes: aceitação do Arcade no modelo padrão, fidelidade sem tautologias, trava cobrindo a bancada, replays por
   família de ponta até o fim de vida.
