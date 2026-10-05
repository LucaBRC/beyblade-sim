<!-- claude---(calibrar-pontas) resultado da 5ª etapa, 05-10-2026 -->
# Resultado: calibrar-pontas, 5ª etapa (crista que segura e parado que segue)

> **Atualização (4ª versão da crista, `a crista guia, não freia`).** O dono pediu: "você não pode fazer o bey perder
> momentum apoiado no tornado ridge, ele não pode perder giro também. A pista real é feita pra ele continuar dentro e
> perder o mínimo de giro possível". A crista agora **desvia** a velocidade radial para a tangente, com |v| igual, e
> não toca no giro. Os números da 4ª versão estão na seção 6. As seções 2 e 3 são da 3ª versão (a que freava).

Branch `trilha/calibrar-pontas`. Pedido do dono (05-10):
- "Na vida real, o bey é segurado pelo tornado ridge [...] sem o tornado segurando, eles inclinam e o metal começa a
  raspar e aí eles viram quase um pião 'roda' e saem pra fora."
- "Encontrar algo que funcione: pare com essas self KO e que deixe os beys voarem pra fora da arena."
- "Quando o beyblade para, ele fica duro e perde a colisão [...] ele poderia continuar o movimento mesmo sem giro até o
  vetor acabar."

As duas opções novas estão **desligadas**. Desligadas, a arena e a mesa compiladas não ganham campo, e tudo fica igual,
bit a bit (os replays passam).

## Resumo para o dono

1. **O diagnóstico confirma o que você descreveu.**
   - Os beys baixos (85XF, X:D, 90WF, 100HF) cruzam a crista andando e rodam por fora em r = 128–141 mm, a ~1,2 m/s,
     com a **roda** apoiada na tigela; a ponta nem toca o chão.
   - O giro cai de 450 para 40 rad/s em ~10 s, e eles deitam ou saem.
   - É geometria: por fora da crista, a tigela sobe 10–14 mm sob a borda da roda, e a roda de um 85 fica só 8,6–10,8 mm
     acima da ponta.
2. **A crista que segura resolve o auto-KO.** Com `cristaSeguraVelocidade` = 0,6 m/s, o auto-KO solo dos 5 beys baixos
   vai a **0/10**. Antes: Mercury 7/10, Diablo 4/10, Omega 3/10, L-Drago 100HF 4/10 e Wing Pegasis 2/10.
3. **As saídas por golpe continuam.** Elas cruzam a crista a 0,5–3 m/s, e acima de vPassa a crista não tira nada.
   - Duelos: as saídas por golpe ficam em 44 de 60 (eram 47), e o auto-KO vai de 3 para 0 (seção 3).
4. **Custo:** sem o tombo, a xf e a x-d passam a durar 120–240 s, acima da faixa do flat de plástico (40–120 s). A
   calibração tinha empurrado o raioGiro da xf para o mínimo (0,02 mm) para compensar o tombo. Ligar a crista pede
   recalibrar o raioGiro dessas pontas (~1 h de CPU). A sonda confirma que cabem: com 0,5 mm, a xf fica em 77–83 s, a
   x-d em 92 s e a wf em 80 s.
5. **O parado que segue** está pronto e testado. Só vale na batalha.

## 1. Diagnóstico (rastro no solo, crista desligada)

| bey | altura da base da roda acima da ponta | o que faz |
|---|---|---|
| Omega Dragonis 85XF | 8,6 mm | cruza a crista em ~1 s e roda por fora, na roda |
| Mercury Anubis 85XF | 10,8 mm | idem; deita aos 13 s com 38 rad/s |
| Diablo Nemesis X:D | 12,7 mm | idem (às vezes cai do lançamento já do lado de fora) |
| Storm Pegasus 105RF | 15,0 mm | fica por dentro e vai para o centro |
| Earth Eagle 145WD | 15,2 mm | sai por 6–14 s, raspa um pouco e volta |

**Tigela do BB-10** (altura do chão, mm):

| r (mm) | 110 | 120 | 125 (pico da crista) | 130 | 135 | 140 | 145 | 150 |
|---|---|---|---|---|---|---|---|---|
| altura | 14,1 | 16,3 | 19,8 | 20,8 | 21,3 | 22,7 | 25,1 | 27,7 |

**A conta:**
- Com a ponta em 135 mm, a borda da roda (raio ~24 mm) fica em ~159 mm, onde o chão está ~14 mm acima do chão sob a
  ponta.
- O 85 só tem 8,6–10,8 mm: ali ele **tem** de se apoiar na roda.
- Por dentro da crista (ponta a 120 mm), a folga do Omega é de ~0,3 mm, a do Mercury ~2,5 mm e a do Pegasus ~6,7 mm.

**A velocidade radial ao cruzar r = 125 mm:**

| caso | velocidade radial | como cruza |
|---|---|---|
| solo, sem choque | 0,03–0,5 m/s | apoiado na ponta ou na roda |
| saída da arena por golpe (duelos, 0,2 s depois do choque) | 0,5–3 m/s | quase sempre no ar |
| saída da arena sozinho (duelos) | 0,13–0,39 m/s | — |

**A crista atual (2,12 mm) não segura:** muitos cruzam com a ponta fora do chão, apoiados na roda.

## 2. A crista que segura (`src/sim/crista-segura.ts`)

**Regra** (chaves `fisica.cristaSegura` e `fisica.cristaSeguraVelocidade`):
- Na subida de dentro da crista, de `raio − flancoDentro` a `raio` (122,5–125 mm no BB-10), quem vai para fora com
  velocidade radial abaixo de vPassa perde essa velocidade a uma taxa a = vPassa²/(2·flancoDentro). Assim, ele para
  antes do pico.
- O alvo do freio é −v_t²·dt/(2r), não zero: é a curva que a parede dá a quem corre colado nela.
- Quem chega com vPassa ou mais passa sem perder nada.
- Não depende de estar apoiado: o bey que cai do lançamento já na crista também é segurado.
- Só + − × ÷ e sqrt. Sem estado entre ticks. Num estádio sem crista, nada muda.

**Versões** (cada uma medida antes da seguinte):

| versão | faixa que freia | quem | resultado |
|---|---|---|---|
| 1 | flanco de fora (17 mm) | só apoiado | **não segurou**: o freio era ~10 m/s², e a curva de quem corre a 1,1–1,4 m/s em r = 125 mm pede 10–16 m/s² |
| 2 | subida de dentro (2,5 mm) | quem chega abaixo de vPassa | Omega, Wing e 100HF a 0/10; o Mercury ainda escapava (6/10) |
| 3 (a do commit) | idem | idem, e o alvo dá a curva | 0/10 nos 5 beys baixos |

Na versão 2, o Mercury derivava ~3 mm/s para fora: a 1,3 m/s em linha reta, cada tick afasta um pouco do centro. Na
versão 3, o Omega e o Mercury correm colados na crista a ~1 m/s, em pé e sem raspar, até o giro acabar. É o padrão
real do flat ao longo da Tornado Ridge.

### Solo (10 sementes, mediana, teto 480 s; "desligada" é a mesma medida, de antes da opção)

| bey | ponta (família, faixa) | desligada | crista 0,6 | crista 0,8 |
|---|---|---|---|---|
| Mercury Anubis 85XF | xf (flat de plástico, 40–120 s) | 12 s, auto-KO 7/10 | 236 s, 0/10 | 244 s, 0/10 |
| Omega Dragonis 85XF | xf | 49 s, 3/10 | 225 s, 0/10 | 231 s, 0/10 |
| Diablo Nemesis X:D | x-d (flat de plástico) | 29 s, 4/10 | 123 s, 0/10 | 127 s, 0/10 |
| Wing Pegasis 90WF | wf (flat de plástico) | 74 s, 2/10 | 130 s, 0/10 | 140 s, 0/10 |
| Lightning L-Drago 100HF | hf (flat de plástico) | 55 s, 4/10 | 77 s, 0/10 | 77 s, 0/10 |
| Storm Pegasus 105RF | rf (flat de borracha, 20–69 s) | 57 s, 0/10 | 60 s, 0/10 | 59 s, 0/10 |
| Meteo L-Drago LW105LF | lf (flat de plástico) | 75 s, 1/10 | 102 s, 0/10 | 102 s, 0/10 |
| Rock Leone 145WB | wb (bola, 150–250 s) | 213 s, 0/10 | 214 s, 0/10 | 214 s, 0/10 |
| Earth Eagle 145WD | wd (bola) | 148 s, 0/10 | 168 s, 0/10 | 167 s, 0/10 |
| Flame Libra T125ES | es (stamina, 250–380 s) | 269 s, 0/10 | 269 s, 0/10 | 269 s, 0/10 |

Leitura:
- O auto-KO some com 0,6 e com 0,8. Fica **0,6**: segura o mesmo e deixa passar mais saídas por golpe.
- Fora da faixa com a crista ligada: xf (225–244 s), x-d (123 s) e wf (130 s). Elas estavam com o raioGiro no piso
  porque o tombo as encurtava. Recalibrar resolve.
- Os outros ficam na faixa (lf 102 s, rf 60 s, wb 214 s, wd 168 s, es 269 s).

**Sonda: com a crista 0,6, cabem na faixa?** (5 sementes, mediana; a faixa do raioGiro dessas pontas vai a 0,5 mm)

| bey | raioGiro (mm) → tempo solo |
|---|---|
| Mercury Anubis 85XF | 0,1 → 147 s · 0,25 → 123 s · **0,5 → 77 s** |
| Omega Dragonis 85XF | 0,1 → 164 s · 0,25 → 134 s · **0,5 → 83 s** |
| Diablo Nemesis X:D | 0,35 → 121 s · **0,5 → 92 s** |
| Wing Pegasis 90WF | **0,35 → 108 s** · **0,5 → 80 s** |

Cabem, com folga, e o auto-KO fica em 0/5 em todas. A recalibração acha o valor exato (entre ~0,3 e 0,5 mm).

## 3. Duelos (6 pares × 10 sementes, teto 120 s)

Pares:
- Pegasus × Leone, L-Drago LF × Libra, Mercury × Earth Eagle, Pegasus × Omega, Diablo × Leone e L-Drago 100HF × Libra;
- sementes 1–10, lançamento normal, sem regras do Arcade.

Classificação:
- "golpe": a saída da arena veio até 0,5 s depois de um choque;
- tombo "por golpe" ou "sozinho": pelo tempo desde o último choque.

| fim do 1º bey | desligada | crista 0,6 | crista 0,6 + choque 0,18 |
|---|---|---|---|
| saiu por golpe | 47 | 44 | 36 |
| tombou logo depois de um choque (≤ 0,21 s) | 2 | 6 | 2 |
| tombou 0,83 s depois de um choque (Omega, com 60 rad/s; caso ambíguo) | 0 | 0 | 1 |
| **auto-KO** (saiu sozinho, ou tombou sem choque recente) | **3** ¹ | **0** | **0** |
| parou sem giro | 8 | 10 | 21 |

¹ 1 saída sozinho; 2 tombos: o Mercury aos 13 s, sem choque, e o Omega 8,6 s depois do último choque.

Leitura:
- **A crista não tira as saídas por golpe:** de 47 para 44, e as 3 viraram derrubada por golpe (tombo logo depois do
  choque). O ataque continua ganhando por fora da arena.
- **O auto-KO some** dos duelos também.
- **Junto com o choque limitado** (etapa 4, 0,18), as saídas por golpe caem para 36/60 e as lutas até o fim do giro
  dobram (21/60).
- Medida da bancada (sem as regras do Arcade). A tela da batalha é com a sessão de gameplay (avisada, com as chaves).

### O que a crista que segura não cobre

- **A calha de fora:** a regra só age do lado de dentro do pico. O bey jogado para fora da crista por um golpe, sem sair
  da arena, ainda roda por fora apoiado na roda e pode tombar sozinho. Nos 60 duelos não houve nenhum caso, mas o caso
  não está descartado.
- **O peso do Diablo** (palpite do dono): não foi examinado. Pelos dados, o tombo da x-d era o mesmo dos 85: cruzava a
  crista, inclusive caindo do lançamento já em cima dela, e rodava na roda por fora. Com a crista, o auto-KO solo do
  Diablo foi de 4/10 a 0/10.

## 4. O parado que segue (`fisica.paradoSegue`, `src/sim/fim-corpo.ts`)

- Só vale com a pós-rodada (a batalha). A bancada, a calibração, a fidelidade e os replays rodam sem.
- O bey que para (sem giro ou tombado) **não é desativado**: entra no mesmo caminho de quem sai da arena.
  - Segue com colisão (o outro bey ainda bate nele e o empurra).
  - Desliza no chão. Apoiado, perde v e L a `AMORTECIMENTO_FORA` = 3/s (o modelo rígido não tem resistência ao
    rolamento; sem isso, o bey deitado rola como o disco de Euler).
  - Dorme ao assentar (|v| < 2 cm/s e |ω| < 2 rad/s), ou em 30 s.
- **Desliza pouco:** a 3/s, um bey parado a 0,5 m/s para em ~1 s, menos que "até o vetor acabar". Se o dono quiser um
  deslize mais longo, o parado pode ganhar um amortecimento próprio, menor (uma chave a mais).
- **Medido só no chão plano** (teste). Não foi visto numa batalha no BB-10 nem na tela.
- O fato `parou` é o mesmo, no mesmo tick. O resultado da rodada não muda (é decidido no 1º fato).
- Os ímãs e as forças do Arcade já ignoram quem está no mapa `fora`, e a crista que segura também.
- **Para a tela** (sessão de gameplay, avisada): `hud/barra-lado.ts` mostra FORA quando `!c.ativo`. Com a opção ligada,
  o parado fica ativo até assentar.
- Teste: `tests/sim/crista-segura.test.ts`. Sem a opção, o bey congela no tick da parada. Com ela, o mesmo fato sai no
  mesmo tick, e o bey segue andando até dormir.

## 5. Testes e portão

- `tests/sim/crista-segura.test.ts` (9 testes): devagar para antes do pico; rápido passa sem perder; para dentro e fora
  da faixa nada muda; a tangencial fica; quem corre colado não deriva; quem encerrou não é segurado; desligadas por
  padrão (arena e mesa compiladas); o parado que segue.
- `docs/parametros.md` regerado (3 parâmetros novos).
- `npm run portao`: **VERMELHO só pelos 10 testes do Arcade que já estavam vermelhos** (etapa 3; 9 consertados na branch
  da sessão de gameplay). tsc ok; vitest 1662 ok e 10 falhas; vazão 11 666 ticks/s. Os replays passam: desligado, nada muda.
- O contrato `CristaSegura` mora em `src/sim/arena.ts` (o content só importa os contratos do sim; `fronteiras.test.ts`).

## 6. A 4ª versão: a crista guia (|v| igual, giro intocado)

**Regra:**
- Na mesma faixa e com o mesmo limiar, a parte radial tirada vira tangencial: a rapidez horizontal fica igual.
- Se o bey vai reto para fora, sem parte tangencial, a radial é refletida e ele volta com a mesma rapidez.
- O momento angular (giro) não é tocado.
- Testes: |v| igual a 1e-12 em cada tick, o bey não passa do pico, e L fica igual.

**Rastro do Omega 85XF, semente 1:**
- Corre colado na crista (r = 122,5 mm) desde o lançamento, a 1,43 → 0,88 m/s em 57 s, em pé (inclinação < 1,2°) e sem
  raspar a roda.
- Na versão que freava, ele escapava aos 1–3 s e só se firmava aos 7 s, a ~1 m/s.
- O giro cai ~4 rad/s por segundo e a rapidez ~0,01 m/s por segundo. Essas perdas são da ponta e do ar, não da crista.

**Solo** (crista 0,6, 10 sementes, mediana):

| bey | desligada | 3ª versão (freia) | **4ª versão (guia)** |
|---|---|---|---|
| Mercury Anubis 85XF | 12 s, auto-KO 7/10 | 236 s, 0/10 | **234 s, 0/10** |
| Omega Dragonis 85XF | 49 s, 3/10 | 225 s, 0/10 | **239 s, 0/10** |
| Diablo Nemesis X:D | 29 s, 4/10 | 123 s, 0/10 | **139 s, 0/10** |
| Wing Pegasis 90WF | 74 s, 2/10 | 130 s, 0/10 | **140 s, 0/10** |
| Lightning L-Drago 100HF | 55 s, 4/10 | 77 s, 0/10 | **77 s, 0/10** |
| Storm Pegasus 105RF | 57 s, 0/10 | 60 s | **59 s, 0/10** |
| Meteo L-Drago LW105LF | 75 s, 1/10 | 102 s | **102 s, 0/10** |
| Rock Leone 145WB | 213 s, 0/10 | 214 s | **213 s, 0/10** |
| Earth Eagle 145WD | 148 s, 0/10 | 168 s | **169 s, 0/10** |
| Flame Libra T125ES | 269 s, 0/10 | 269 s | **269 s, 0/10** |

**Duelos** (os mesmos 60):

| fim do 1º bey | desligada | 3ª versão | **4ª versão** | 4ª + choque 0,18 |
|---|---|---|---|---|
| saiu por golpe | 47 | 44 | **46** | 41 |
| tombou logo depois de um choque (≤ 0,5 s) | 2 | 6 | **2** | 2 |
| tombou 1,47 s depois de um choque (Libra com 74 rad/s; ambíguo) | 0 | 0 | **1** | 0 |
| auto-KO | 3 | 0 | **0** | 0 |
| parou sem giro | 8 | 10 | **11** | 17 |

Leitura:
- Guiar em vez de frear devolve as saídas por golpe a 46 de 60 (quase as 47 de sem a crista).
- O auto-KO continua em 0, e os beys baixos duram um pouco mais (não perdem rapidez na crista).
- Ligar continua pedindo recalibrar o raioGiro do flat de plástico. A sonda refeita com a 4ª versão (5 sementes) mostra
  que cabe na faixa de 40–120 s, sem auto-KO:
  - com 0,5 mm: Mercury 77 s, Omega 83 s, Diablo 92 s, Wing 82 s;
  - com 0,25–0,35 mm: 107–135 s.

**Fidelidade** (os 16 comportamentos; `vite.fidelidade.config.ts`, worktree com o tuning extra `zz-crista.ts`, que
não foi commitado):
- **Desligada:** 5 ok e 11 falham. **Crista 0,6 (4ª versão):** os **mesmos** 5 ok e as mesmas 11 falhas (1, 2, 5, 7, 11,
  12, 15, 16, 18, 22, 23).
- Nenhum comportamento que passava quebra.

| número | desligada | crista 0,6 |
|---|---|---|
| [3] coice com giro igual / oposto | 2,154 / 0,331 m/s | 2,178 / 0,345 m/s |
| [22] mediana Pegasus × L-Drago; Libra × Leone | 29,0 s; 15,4 s | 29,7 s; 16,9 s |
| [23] vitórias Pegasus × L-Drago | 95% × 5% | 97% × 3% |
| [21] 50 duelos Pegasus × L-Drago: saídas / paradas | 19 / 30 | **9 / 40** |
| [9] saídas da arena, lançamento normal / sliding / fraco | 43% / 40% / 7% | **20% / 57% / 13%** |
| [11] raio médio da LF (L-Drago) de 1 a 10 s | 135 mm | 122 mm (corre colado na crista) |

**Ponto de atenção:** nos duelos Pegasus × L-Drago LF da fidelidade, as saídas da arena caem pela metade (19 → 9; 43%
→ 20% no lançamento normal). A LF corria por fora da crista (raio médio de 135 mm) e agora corre colada nela (122 mm).
- Não separei quantas das 19 eram auto-KO da L-Drago. Na 3ª etapa, uma semente já saía sozinha aos 3,9 s.
- Nos 60 duelos da bancada, as saídas por golpe quase não mudam (47 → 46).
- Se o dono quiser mais saídas, o limiar `cristaSeguraVelocidade` desce até 0,2 m/s, e a crista passa a segurar menos.

**Bench** (3ª versão, a que freava; a 4ª não foi refeita): Libra × Leone, Libra 80% (desligada: 70%); Pegasus × Leone,
Pegasus 70% (58%), 92% por saída.

## Decisões do dono

1. Ligar `fisica.cristaSegura` com 0,6? Ligar pede, junto:
   - recalibrar o raioGiro das pontas de flat de plástico (`npm run calibrar`, ~1 h);
   - regerar os replays;
   - rodar os testes do Arcade.
2. Ligar `fisica.paradoSegue`? Só muda a tela da batalha. A sessão de gameplay ajusta a HUD.
3. Continua em aberto da etapa 4: a normal do choque limitada (0,18).
