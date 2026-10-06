<!-- claude---(diagnostico-batalhas) -->
# Diagnóstico das batalhas, v2: o problema por 8 perspectivas, com as soluções testadas

**O que mudou da v1.** A v1 ranqueou causas. A v2 ataca o problema por perspectivas diferentes (mecânica, numérica,
espaço, tensão, partida, tipos, agência e tela) e **testa as soluções**. São 14 variantes × 135 duelos, todas em
contrafactual **só em memória**: nada em `src/sim`, `src/core`, `src/content` nem `data/` mudou.

**Base da medida:**
- Carimbo `d6c9194`, BB-10 e lançamento `normal` perturbado.
- 10 beys, 45 pares × sementes 1, 2 e 3 = 135 duelos por variante, com teto de 90 s. O teto conta como 90 s nas medianas.

**Scripts** (`src/tools/diag/diagnostico-batalhas/`):
- `medir.ts`: os duelos;
- `variantes.ts`: as soluções;
- `gancho-normal.ts`: a normal limitada, um gancho de carregamento como o `trig-args-gancho.ts`;
- `perda-giro.ts`: o orçamento do choque;
- `resumo.ts` e `partida.ts`: as tabelas.

## 0. Resposta curta

1. **O defeito é um só.** O impulso normal sai do flanco do dente e tem braço em torno do eixo. Num tick ele tira giro
   (64% da perda de giro do choque vem daí, não do atrito) e põe esse giro em translação: o bey vai de 0,43 para 3,0 m/s e
   voa 5 cm.
   - Cortar o atrito pela metade **não muda nada**.
   - Pôr a parte horizontal da normal no radial (φ = 0) leva o ring out em 1,5 s do 1º choque de **67% para 13%**, a
     mediana de 3 para 24 s e o giro que fica de 0,68 para 0,94, **sem nenhuma regra arcade**. Isso é melhor que o teto
     de 75 N da tela, que dá 20%.
2. **Consertar o choque não basta.** Os beys quase não se reencontram: só 3–5% do tempo perto, e de 4 a 11 s seguidos sem
   golpe.
   - O centro do BB-10 é plano e não há nada que mate a órbita.
   - **A atração ao centro não funciona**: força central sem perda faz órbita, não encontro.
   - O que funciona é **busca mútua** ou **tigela**. Na física consertada mais busca, a luta tem 15 golpes (antes 1) e
     passa 14% do tempo perto (antes 3%).
3. **A luta é monótona.** Nenhuma variante passa de 25% de duelos com virada da vantagem de giro, nem de 13% com
   quase-saída. Quem está na frente depois do 1º choque ganha. Isso é design (falta virada e agência), não física.
4. **A tela recompensa o bug.** Os limiares do VFX são de impulso absoluto, medidos na física de choque inflado.
   - Na batalha, só 13% dos golpes que causam o ring out ganham hitstop.
   - Com a física consertada, **0%**.

**Rota recomendada** (§4):
1. Onda 0, a tela: limiar do VFX por consequência, melhor de 3 e fim de rodada encenado.
2. Onda 1, a física: a normal no radial agora, como proxy; o choque com duração depois.
3. Onda 2, os encontros: busca por tipo de ponta.
4. Onda 3, a virada: especial e assimetria de tempo entre os tipos.

## 1. As variantes e as métricas

| Variante | Camada | O que muda (só em memória) |
|---|---|---|
| `pura` | física | nada: a bancada, a fidelidade e os replays |
| `mu-metade` | física | atrito bey × bey × 0,5 (todos os pares) |
| `pura+phi10` / `pura+phi0` | física | a parte horizontal da normal bey × bey fica a no máximo 10° / 0° do radial de A; a vertical (upper e smash) fica (`gancho-normal.ts`) |
| `pura+tigela+phi0` | física + estádio | φ = 0 e o centro afundado 5 mm num paraboloide até r = 100 mm (declive de 0,1 na borda do platô) |
| `batalha` | jogo | o que a tela roda hoje: `data/arcade.ts` + `data/tuning/arcade.ts` (75 N; ar, ponta e pancada 0,6) |
| `bat+tigela` | jogo + estádio | a batalha com a tigela |
| `bat+centro` | jogo | a batalha com a = −6·r (s⁻²), para quem toca o chão |
| `bat+centro-amort` | jogo | a batalha com a = −6·r − 0,8·v (a órbita perde energia) |
| `bat+mira` | jogo | a batalha com o lançamento 30° para dentro, a 0,8 m/s |
| `bat+busca` | jogo | a batalha com cada bey acelerando 0,6 m/s² rumo ao outro (desliga a < 5 cm) |
| `bat+f50+busca` | jogo | a busca e o choque a 50 N |
| `bat+busca+phi0` | física + jogo | φ = 0 com a batalha e a busca |
| `bat+busca+especial+phi0` | física + jogo | o anterior com o especial da spec §5: quem está > 10% atrás no giro e a < 8 cm dispara Δv de 1 m/s rumo ao outro, por 10% do giro, uma vez por rodada (pelo comando `impulso`, que o sim já tem) |

As métricas novas (`rodada.ts`) medem tensão, não só duração:

- **golpes**: choques ≥ 0,004 N·s;
- **perto**: fração do tempo com os centros a < 6 cm;
- **virada**: a vantagem de giro relativo troca de lado, com histerese de 5%, depois do 1º choque;
- **quase-saída**: o bey passa de r = 16 cm e volta a 13 cm sem sair;
- **maior vazio**: o maior intervalo sem golpe;
- **final morto**: o tempo entre o último golpe e o fim.

As **faixas-alvo** são escolha de design minha, ancorada na spec §7 (22: "ataque × ataque em segundos, stamina × stamina
em minutos"):
- mediana de 10–45 s;
- ring out até 1,5 s do 1º choque < 15%;
- lutas de um golpe só < 15%;
- 0,4–1,5 golpe por segundo;
- virada em ≥ 40% dos duelos;
- quase-saída em ≥ 30%;
- final morto < 3 s;
- teto < 5%.

## 2. As perspectivas

### P1. Mecânica do choque: o orçamento de momento angular

`perda-giro.ts` lê o fato `contato` a cada tick (é só saída e não muda o hash). Nos 10 ms do 1º choque, ele separa o que o
impulso normal tira do eixo, ((ponto − p) × n·jn)·eixo, da variação total de L·eixo.

| Variante | giro que fica 100 ms depois (p25 / mediana) | beys eliminados em 100 ms | parte da perda de giro pelo braço da normal (mediana) | \|v\| antes → depois | voo (mm, p50) |
|---|---|---|---|---|---|
| pura | 0,39 / 0,68 | 60 de 266 | **0,64** | 0,43 → **3,04** | 51 |
| mu-metade | — | — | — | — → 3,05 (só o depois; medir.ts) | 54 |
| pura+phi10 | 0,81 / 0,88 | 4 de 266 | 0,29 | 0,43 → 1,33 | 33 |
| pura+phi0 | **0,91 / 0,94** | 1 de 264 | 0,05 | 0,44 → **0,89** | 13 |
| batalha (arcade) | 0,86 / 0,91 | 4 de 262 | 0,98 (o teto corta o jn, e a pancada 0,6 devolve parte) | 0,42 → 1,07 | 25 |

**Leitura:**
- A perda de giro (C2 da v1) e o tiro (C1) são **o mesmo defeito**. A normal do flanco tem braço R·sen φ em torno do
  eixo: ela tira giro e devolve translação, num tick.
- O atrito é coadjuvante: cortá-lo pela metade não muda nenhum número.
- A regra arcade (o teto de força) trata o sintoma e o braço continua lá: 98% da perda que sobra ainda vem dele.

### P2. Numérica: o contato real cabe dentro de um tick

- A 497 rad/s, a roda gira **14° por tick** (janela `|ω|·dt` de `contato-beys.ts:61`), e o contato real dura 0,1–0,5 ms,
  menos que o tick de 0,5 ms.
- O detector pega o raio varrido máximo da janela, a ponta do dente, e o laço aplica **todo** o impulso na normal daquele
  instante.
- No real, durante o contato o dente gira e a normal varre do flanco ao radial, e a média sai quase radial. O choque
  rígido escolhe o pior ângulo do intervalo.
- Por isso φ = 0 é um **proxy** da física certa (a normal média) e não a física certa. A solução de verdade é o choque com
  duração (subpassos, `origin/trilha/contato-com-duracao`), em que a normal é refeita ao longo do contato.
- φ = 10° resolve metade, φ = 0° resolve quase tudo. O φ efetivo real está entre os dois e depende do dente.

### P3. Espaço: por que os beys não se reencontram

| Variante | perto | golpes por segundo | maior vazio (s, mediana) | teto | lutas de um golpe só |
|---|---|---|---|---|---|
| batalha | 4% | 0,33 | 7,9 | 14% | 16% |
| bat+centro (−k·r) | 4% | 0,30 | 8,7 | 8% | 10% |
| bat+centro-amort (−k·r − c·v) | 7% | 0,36 | 6,2 | 11% | 3% |
| bat+tigela | 5% | 0,38 | 7,7 | 6% | 6% |
| bat+mira | 4% | 0,26 | 10,1 | 7% | 7% |
| **bat+busca** | 5% | **0,61** | **4,1** | 7% | 6% |
| pura+phi0 | 5% | 0,29 | 10,8 | 0% | 17% |
| pura+tigela+phi0 | 11% | 0,40 | 8,0 | 0% | 10% |
| **bat+busca+phi0** | **14%** | **0,62** | 6,7 | 7% | **1%** |

**Leitura:**
- O BB-10 do mapa é plano de r = 0 a 90 mm, 18 cm de platô num estádio de 37 cm.
- Força central pura gera órbita (oscilador harmônico), não convergência. No real, os piões se juntam no meio porque o
  atrito da ponta mata a órbita. Daí o fracasso de `bat+centro` e o ganho pequeno de `centro-amort`.
- A mira, do jeito que testei (30° para dentro, 0,8 m/s), **atrasa** o 1º choque, de 1,8 para 2,7 s: os dois cruzam o
  centro em tempos diferentes. Mira útil precisa de alvo, que é o que a busca faz.
- A busca dobra os golpes por segundo e corta pela metade o maior vazio. Com o choque consertado (φ = 0), o "perto" sobe
  para 14%. Antes, cada encontro terminava num arremesso.

### P4. Curva de tensão: a luta é monótona

| Variante | com virada | com quase-saída | final morto nos sleep outs (mediana / p75, s) | metas cumpridas (de 8) |
|---|---|---|---|---|
| pura | 9% | 2% | 4,0 / 6,8 | 3 |
| batalha | 11% | 10% | 5,2 / **18,1** | 2 |
| pura+phi0 | 19% | 9% | — | 3 |
| pura+tigela+phi0 | 19% | 7% | — | 5 |
| bat+f50+busca | 16% | 7% | — | 5 |
| bat+busca+phi0 | 21% | 8% | 1,8 / 2,9 | 5 |
| bat+busca+especial+phi0 | **25%** | 7% | 1,5 / 2,6 | **6** |

As fases de uma boa luta de pião são abertura, troca de golpes, resistência e final. Hoje:

- **física pura**: "2 s de órbita → 1 golpe → fim" (70% das lutas têm ≤ 1 golpe);
- **tela**: "golpe → órbitas separadas → sleep out com até 18 s sem nada antes" (p75).

Duas metas falham em **todas** as variantes: virada (≥ 40%) e quase-saída (≥ 30%). Consertar a física dobra as viradas
(9% → 19%), mas a luta segue decidida pelo 1º choque. Isso não se conserta com física: é um problema de **virada** (P7) e
de **borda** (falta o "quase caiu": a tigela sobe e a saída é larga, então quem chega à borda sai).

### P5. A partida, não a rodada

`partida.ts` monta partidas a 3 pontos reamostrando as rodadas do mesmo par, com 8 s entre rodadas para relançar.

| Variante | partida p25 / mediana / p75 (s) | 3 × 0 | com virada no placar | chega a 2 × 2 |
|---|---|---|---|---|
| pura | 32 / 43 / 66 | 63% | 18% | 17% |
| batalha | 61 / 108 / 208 | 60% | 20% | 19% |
| bat+busca | 57 / 78 / 125 | 51% | 24% | 22% |
| bat+busca+phi0 | 87 / 125 / 205 | 75% | 12% | 11% |

**Leitura:**
- A melhor de 3 dá à física pura uma partida de 43 s, que já é um formato jogável. **A tela não a tem** (C4 da v1): o
  jogador vê só uma rodada.
- O placar vira pouco, porque cada confronto é muito determinístico. Ressalva forte: com 3 sementes por par, a taxa de
  vitória só pode ser 0, ⅓, ⅔ ou 1, o que superestima os 3 × 0. Precisa de 20+ sementes por par para valer como número.

### P6. Tipos: quem dá identidade e quem achata

Duração mediana (s) / ring out, por par de tipos (pela ponta: A = RF, R2F, LF e CS; D = WB e SD; S = ES, S, WD e FS):

| Variante | A×A | A×D | A×S | D×S | S×S |
|---|---|---|---|---|---|
| pura | 7 / 39% | 2 / 79% | 3 / 73% | 3 / **92%** | 4 / 72% |
| **pura+phi0** | 23 / 11% | 14 / 33% | 23 / 13% | 42 / 21% | **72** / 11% |
| pura+tigela+phi0 | 19 / 17% | 23 / 21% | 21 / 13% | 33 / 4% | 26 / 17% |
| batalha | 7 / 50% | 20 / 33% | 20 / 42% | 22 / 38% | 65 / 39% |
| bat+f50+busca | 19 / 22% | 17 / 33% | 18 / 23% | 18 / 29% | 19 / 28% |
| bat+busca+phi0 | 32 / 6% | 27 / 21% | 26 / 13% | 26 / 8% | 40 / 11% |

**Leitura:**
- **A física consertada é a que mais dá identidade aos tipos.** Stamina × stamina dura 72 s e ataque × defesa 14 s, a
  forma que a spec pede no item 22. A defesa para de voar: D × S cai de 92% para 21% de ring out.
- **A busca uniforme achata tudo** para 17–19 s, porque um stamina que corre atrás do outro deixa de ser stamina.
- A correção de design é a **busca por tipo**: forte nas pontas de ataque (RF, R2F, LF), zero nas de stamina e defesa.
  Ela produz o pedra-papel-tesoura em vez de apagá-lo (não testado; ver §5).
- Com a física consertada, o ring out cai a 6–21% e o sleep out vira o fim normal (59–73%). Para o ataque continuar
  viável, a onda 2 precisa medir A × D e A × S com o alvo de 30–45% de ring out para o atacante. A alavanca é a
  intensidade da busca do atacante e a `forcaChoque`, nunca o braço da normal de volta.

### P7. Agência e virada

O especial da spec §5 entra pelo comando `impulso` que o sim já tem. Testei uma política simples (o bey atrás dispara
quando chega perto):
- a virada passa de 21% para 25%;
- o teto cai de 7% para 4%;
- o final morto cai para 1,5 s;
- e a variante passa a cumprir 6 de 8 metas, a melhor de todas.

Pagando 10% do giro, o especial é um momento de destaque, não uma máquina de virada. Para a luta ter virada de verdade,
duas alavancas de design, sem física nova:

- **Tempo assimétrico entre os tipos.** O ataque domina cedo e o stamina tarde, e o relógio de giro passa a ser a tensão.
  A física consertada já começa a produzir isso: S × S dura 72 s e A × A 23 s.
- **Especial de quem está atrás com recompensa por posição** (a spec cita o Pegasus alto na rampa), em vez de por
  proximidade.

### P8. Tela: o golpe que decide não aparece

Medido nas rodadas que acabaram em ring out, pelo impulso do último golpe antes da saída (o que o VFX usa para
classificar):

| Variante | impulso do golpe decisivo (mediana) | ≥ forte (0,1202 N·s) | ≥ fortíssimo, o único com hitstop (0,1343 N·s) |
|---|---|---|---|
| pura | 0,114 N·s | 43% | 34% |
| batalha | 0,074 N·s | 19% | **13%** |
| bat+busca+phi0 | 0,043 N·s | **0%** | **0%** |

- Os limiares (`data/vfx/impactos.ts:30`) são percentis do fato `contato` da física pura. Eles escalam o efeito pelo
  tamanho do impulso, **não pela consequência**.
- Com o choque consertado, nenhum golpe decisivo ganharia efeito grande.

O resto do levantamento da v1 vale (`src/tools/visao/`):
- câmera fixa, com o bey a ~10% da altura da tela;
- sem som;
- fim de rodada = a cena congela e o texto muda;
- sem 3-2-1;
- sem barra de giro;
- sem melhor de 3.

### Referência: o real

A fidelidade de base já diz que a física diverge do real nos números de duração:
- Libra × Leone tem mediana de 13,3 s, contra ≥ 60 s ("minutos");
- Pegasus vence o L-Drago em 83,5%, contra 25–75%;
- 13 de 16 testes falham (`docs/agentes/nuvem/fidelidade-antes-f949b4a.txt`).

Com φ = 0, S × S vai a 72 s e D × S a 42 s, na direção do real. **Não rodei a fidelidade com φ = 0** (o pedido proíbe
`npm run fidelidade` aqui). É a 1ª medida da onda 1.

## 3. Catálogo de soluções (todas medidas, exceto as marcadas)

| # | Solução | Camada | Efeito medido (contra a base da camada) | Esforço | Risco ao determinismo | Decisão |
|---|---|---|---|---|---|---|
| S1 | **Normal horizontal bey × bey no radial** (φ ≤ φmax em `normal-contato.ts`) | física | RO em 1,5 s 67 → 13%; mediana 3 → 24 s; giro que fica 0,68 → 0,94; voo 51 → 13 mm; tipos se separam | baixo (~15 linhas; o embrulho está em `gancho-normal.ts`, pronto para virar código) | baixo: soma, produto e raiz, com cos e sen de φmax como constantes; replays regerados | **dono + revisor.** Proxy de S2, tira parte do smash do flanco. Rodar a fidelidade antes |
| S2 | Choque com duração (Hunt-Crossley em subpassos; protótipo na branch) | física | **não medido** (P2 prevê o efeito de S1, por física certa) | alto | médio (o relatório anterior lista o que falta) | dono, depois de S1 dar a referência |
| S3 | Atrito bey × bey menor | física | **nenhum** (RO 67 → 67%) | — | — | descartar como causa |
| S4 | **Tigela no centro** (5 mm, r = 100 mm) | estádio (dado) | com φ = 0: perto 5 → 11%, golpes 5 → 7, lutas de um golpe 17 → 10%. Na batalha: teto 14 → 6% | médio (conferir o BB-10 real; refazer a grade) | nenhum no sim (é dado), replays regerados | conferir o estádio real antes |
| S5 | Atração ao centro (−k·r) | arcade | **nenhum** em encontros (perto 4 → 4%) | — | — | descartar |
| S6 | Atração ao centro com perda (−k·r − c·v) | arcade | lutas de um golpe 16 → 3%; perto 4 → 7% | baixo | baixo (entra no hash com a regra) | fraca: perde para S7 |
| S7 | **Busca mútua** (0,6 m/s²) | arcade | golpes por segundo 0,33 → 0,61; maior vazio 7,9 → 4,1 s; com φ = 0, 15 golpes e perto 14% | baixo (`RegrasArcade.busca` + `arcade-contatos.ts` + `data/arcade.ts`) | baixo (aritmética; só com a regra) | **sim, por tipo de ponta** (S7b) |
| S7b | Busca por tipo (forte no ataque, zero no stamina) | arcade | **não medido** (P6 prevê que preserva a identidade) | baixo | baixo | medir na onda 2 |
| S8 | Mira para dentro no lançamento | lançamento | **piora**: 1º choque 1,8 → 2,7 s; golpes por segundo 0,33 → 0,26 | — | nenhum | descartar nesta forma; a mira da spec é escolha do jogador |
| S9 | Choque a 50 N (o botão que existe) | arcade | com a busca: lutas de um golpe 2%; voo 13 mm; RO em 1,5 s 12% | trivial (`data/tuning/arcade.ts`) | nenhum fora do hash da batalha | sim, enquanto S1 não entra |
| S10 | **Especial** (spec §5, comando `impulso`) | jogo | virada 21 → 25%; teto 7 → 4%; 6 de 8 metas | médio (tecla, condição, HUD) | nenhum (o comando já é determinístico) | sim, depois da onda 2 |
| S11 | **Melhor de 3 na tela** (`somarRodada`) | regra / tela | partida de 43 s (pura) a 125 s (S1 + S7) | baixo | nenhum | **sim, já** |
| S12 | **VFX por consequência**: hitstop e câmera lenta no golpe que causa a eliminação (até 1,5 s antes) e no 1º choque, além do impulso absoluto | tela | hoje só 13% dos golpes decisivos ganham hitstop; com S1, 0% | baixo a médio (replay determinístico do fim, spec §5) | nenhum (só visual) | **sim, já** |
| S13 | Câmera de transmissão, barra de giro, som pelo RPM, 3-2-1, fim de rodada encenado (sleep out com o bambolear em câmera lenta) | tela | não medido (legibilidade) | médio | nenhum | sim, junto com S12 |

## 4. Roteiro recomendado

| Onda | O que entra | Por que nesta ordem | Pronto quando (com `medir.ts` / `resumo.ts`) |
|---|---|---|---|
| **0, a tela** | S11 + S12 + S13, e S9 (50 N) como paliativo | não depende de decisão de física; vale para qualquer física | o golpe decisivo tem hitstop em > 80% das rodadas; existe a partida melhor de 3; sleep out com efeito |
| **1, o choque** | S1 (φmax como constante, ligado por padrão depois da revisão). S2 fica como trilha separada, comparada contra S1 | é a causa raiz de C1 e C2; sem ela, tudo acima da física é paliativo | física pura: RO em 1,5 s < 15%, giro que fica p25 > 0,85; fidelidade 22 e 23 iguais ou melhores; replays regerados; upper e smash (comportamento 6) conferidos |
| **2, os encontros** | S7b (busca por tipo); S4 se o BB-10 real tiver declive; revisar `forcaChoque` e `giro.ar` depois de S1 (talvez não sejam mais necessários) | sem encontros a física boa vira luta vazia (P3, P4) | perto > 10%, golpes por segundo 0,4–1,5, lutas de um golpe < 5%, teto < 5% e as durações por tipo ainda diferentes (S × S > 2× A × A) |
| **3, a virada** | S10 (especial com condição de posição) e o relógio assimétrico por tipo | só faz sentido com encontros e golpes legíveis | virada em ≥ 30% das lutas; quase-saída em ≥ 20%; partida chega a 2 × 2 em ≥ 25% (com 20+ sementes por par) |

**Trade-offs a decidir:**
- S1 tira parte do "smash" do flanco: o dente inclinado deixa de dar coice lateral. Se a identidade do Pegasus depender
  disso, use φmax ≈ 10–15° em vez de 0°, ou S2.
- A busca é linguagem de anime e de jogo de Beyblade, não da física. Por isso fica na camada arcade, desligada na
  bancada e na fidelidade, como as outras regras.

## 5. O que não consegui verificar

- **A fidelidade com S1** (`npm run fidelidade` fora do escopo): Pegasus × L-Drago, o spin steal (comportamento 2), upper e
  smash (6) e o coice de giro igual × oposto (3).
- **S2** (choque com duração) e **S7b** (busca por tipo) não foram rodados.
- **O BB-10 real**: não sei se o centro é plano e se as saídas têm 66° cada.
- **Amostra:** 3 sementes por par. Bom para tendências entre variantes, que usam as mesmas sementes. Fraco para taxa de
  vitória e para as partidas (P5).
- **Métricas de tensão:** a histerese da virada (5%) e os raios da quase-saída (16 e 13 cm) são escolhas minhas.
- **A tela não foi aberta no navegador:** P8 é por leitura do código mais a medida do impulso.
- **As variantes de jogo** são aproximações. Velocidade mexida antes do passo, para quem toca o chão, faz o papel da
  futura regra no sim. A regra de verdade entraria no laço, com hash.

## 6. Como reproduzir

```
node src/tools/diag/diagnostico-batalhas/medir.ts <variante> <fatia> <fatias> <saida.jsonl> [--teto 90] [--sementes 1,2,3]
DIAG_PHI=0 node src/tools/diag/diagnostico-batalhas/medir.ts pura 0 4 phi0-0.jsonl     # a normal limitada (gancho)
node src/tools/diag/diagnostico-batalhas/resumo.ts  <*.jsonl>     # as tabelas de §2 e as metas
node src/tools/diag/diagnostico-batalhas/partida.ts <*.jsonl>     # melhor de 3 (P5)
[DIAG_PHI=0] node src/tools/diag/diagnostico-batalhas/perda-giro.ts <variante> --sementes 1,2,3   # orçamento do choque (P1)
```

As variantes estão em `variantes.ts`. Com 4 fatias em paralelo (4 núcleos), cada variante leva de 2 a 6 min; o
`perda-giro.ts`, ~1–2 min.
