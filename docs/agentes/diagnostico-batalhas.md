<!-- claude---(diagnostico-batalhas) -->
# Diagnóstico: por que as batalhas acabam rápido e de um jeito broxante

Diagnóstico, não conserto: nada em `src/sim`, `src/core`, `src/content` nem `data/` foi alterado. Todos os números são do
carimbo **`d6c9194`** (branch `claude`), BB-10, lançamento `normal` perturbado, 10 beys, 45 pares × sementes 1, 2 e 3 =
**135 duelos por variante**, com teto de 90 s. As três variantes:

- **pura**: a física sem arcade. É o que a bancada, a fidelidade e os replays rodam.
- **batalha**: o que a tela roda. `data/arcade.ts` + `data/tuning/arcade.ts`: choque a 75 N, ar ×0,6, ponta 0,6 e pancada 0,6.
- **f75**: só o teto de força a 75 N.

Scripts em `src/tools/diag/diagnostico-batalhas/` (`medir.ts`, `rodada.ts`, `resumo.ts` e `perda-giro.ts`). O comando
está no cabeçalho de cada um.

## 1. Veredito

1. **Acaba rápido porque o 1º choque é uma explosão.** O impulso é rígido e instantâneo, e a normal sai do flanco do
   dente, então o giro vira velocidade de translação. Na física pura o bey vai de 0,43 para 3,0 m/s (7×) e voa 5 cm.
   61% dos duelos acabam em ring out até 0,5 s depois do 1º choque, e 70% acabam com um golpe só. A mediana é de 3,1 s.
2. O mesmo choque ainda **tira 32% do giro** de cada bey (mediana; p25: 61%). Quem não sai fica sem giro ou tomba logo.
3. **É broxante por outro motivo, que o botão arcade não resolve.** Com a camada arcade (o que a tela mostra), a luta
   dura 12 s, mas tem 4 golpes no total (0,39 por segundo). Os beys passam só 4% do tempo perto um do outro.
   - 14% das lutas chegam aos 90 s sem ninguém cair, com 0 a 2 golpes.
   - Os sleep outs terminam com o vencedor a 29% do giro: duas piorras morrendo longe uma da outra.
4. Não há curva de tensão. Na física pura a luta é "2 s de órbita, uma pancada, fim". Com o arcade é "uma pancada,
   órbitas separadas, a luta esvazia".
5. **A tela não vende o golpe que decide.** O 1º choque (mediana de 0,10 N·s) cai no nível "médio" do VFX, que não tem
   hitstop, tremor nem clarão. A câmera é fixa e não há som. No fim, a cena congela e só o texto do HUD muda. Também não
   há melhor de 3 na tela, então uma rodada de 3 s é a partida inteira.

## 2. Causas ranqueadas por impacto

Classificação: **[F-errada]** física errada · **[F-ajuste]** física certa, mal ajustada · **[Regra]** regra de jogo ·
**[Tela]** apresentação.

### C1. O 1º choque converte giro em translação: Δv de 7× e voo de 5 cm [F-errada]

**Medida (pura, `medir.ts` + `perda-giro.ts`):**

| Medida | pura | batalha | f75 |
|---|---|---|---|
| \|v\| horizontal máximo antes → 100 ms depois do 1º choque (medianas) | 0,43 → **3,04 m/s** | 0,42 → 1,07 | 0,43 → 1,05 |
| p75 / p90 do \|v\| depois | 3,98 / 4,22 | 1,82 / 2,09 | 1,32 / 1,97 |
| voo máximo (fundo da ponta acima do chão) até 300 ms depois: mediana / p90 | **51 / 133 mm** | 25 / 84 | 20 / 71 |
| ring out até 0,5 / 1,5 / 5 s do 1º choque | **61% / 67% / 70%** | 16% / 20% / 31% | 14% / 20% / 26% |
| duelos que acabam com ≤ 1 golpe (≥ 0,004 N·s) | **70%** | 16% | 14% |
| duração: p10 / mediana / p90 | 0,6 / **3,1** / 34,8 s | 1,5 / 12,1 / 58,7 s | 2,3 / 13,3 / 50,9 s |
| tempo do 1º choque ao fim: mediana | **0,14 s** | 8,7 s | 8,6 s |

**Mecanismo, já descrito e aqui conferido:**

- A normal do par é a da face do contorno no ponto (`src/sim/normal-contato.ts:44-52`, regra vértice × face). No flanco
  de um dente ela sai do radial por φ, e a velocidade do ponto (ωR ≈ 497 rad/s × ~22 mm ≈ 11 m/s) entra na normal com
  ωR·sen φ.
- O laço resolve isso num tick, com um impulso rígido (`src/sim/impulsos.ts`, `preparar.ts`).
- O impulso do 1º choque tem mediana de **0,10 N·s** (p90 0,15) em beys de 35 a 40 g, ou seja Δv ≈ 2,7 m/s. Bate com os
  3 m/s medidos.
- A restituição não é a culpada. Metal × metal tem e0 no meio de 0,3–0,7 (`data/fisica.ts:26-30`), e a queda por
  escoamento (Johnson §11.4) já a derruba para ~0,2 a 7 m/s. O problema é a velocidade normal que o giro injeta.

O ring out de 67% em 1,5 s reproduz a medida anterior (67%), e o f75 reproduz os 20% de `data/arcade.ts:29`. A
ferramenta bate com a de antes.

**Por que é física errada:** no real o contato dura 0,1 a 0,5 ms, e nesse tempo o dente gira e a normal volta ao radial.
Com 2 kHz (0,5 ms por tick) e o impulso aplicado inteiro na normal do flanco, o sim pega o pior ângulo.

### C2. Cada choque drena giro demais e derruba o bey [F-errada / F-ajuste]

`perda-giro.ts` compara o giro (ω·eixo) no tick antes do 1º choque com o giro 100 ms depois, por bey:

| Medida | pura | batalha | f75 |
|---|---|---|---|
| giro que fica: p10 / p25 / mediana | 0,31 / **0,39 / 0,68** | 0,80 / 0,86 / 0,91 | 0,66 / 0,78 / 0,84 |
| beys eliminados até 100 ms depois do 1º choque | **60 de 266** | 4 de 266 | 1 de 266 |
| inclinação 100 ms depois: mediana / > 30° | 18° / 65 de 266 | 10° / 1 | 11° / 2 |

- Na física pura, 11% dos duelos acabam em **`tombou` a 20–60 ms do 1º choque**. Os dois beys ficam com 25–37% do giro, e
  um bey de defesa sozinho perderia ~1% nesse tempo.
- O mecanismo provável é o atrito de Coulomb no flanco. Com giros iguais, as superfícies escorregam a ~20 m/s uma contra a
  outra, e o atrito é μ·jn com o jn inflado de C1 (μ entre 0,2 e 0,5, `data/fisica.ts:26-30`). Como torque, μ·jn·R ≈
  0,35 × 0,1 × 0,022 ≈ 14% de L num tick. O que passa disso vem dos ticks seguintes da sequência e da roda raspando o chão
  com o bey inclinado. **Não isolei a parcela de cada um** (ver §4).
- Na batalha, a regra `giroPancada` (0,6) devolve 40% da perda e o teto de 75 N corta o jn. Por isso o giro que fica sobe
  para 0,91.

### C3. Depois do 1º choque os beys quase não se reencontram [F-ajuste + Regra]

O que faz a luta da tela (batalha) ser vazia, mesmo durando 12 s:

| Medida (batalha) | Valor |
|---|---|
| fração do tempo com os centros a < 6 cm | mediana **4%** (pura 3%, f75 4%) |
| golpes por duelo / por segundo | mediana 4 / **0,39** |
| intervalo médio entre golpes, depois do 1º | mediana **2,0 s**, p75 5,5 s |
| duelos no teto de 90 s | **14%**, com mediana de 2 golpes e 0,6% do tempo perto |
| pares no teto | quase todos stamina × stamina (Libra, Sagittario, Wolf) ou contra o L-Drago |

Causas no código:

- **O centro do BB-10 é plano.** No mapa de altura, a altura é 11,4 mm de r = 0 a r = 90 mm, e a tigela sobe de 12 mm
  (100 mm) a 36 mm (160 mm). Isso dá um platô de 18 cm num estádio de 37 cm, sem declive que leve os dois ao centro. Os
  stamina de ponta afiada ficam onde caíram. A geometria vem do dump (`data/estadios/bb10.ts:11`) e deve ser fiel ao
  modelo 3D, mas **não conferi se o BB-10 real é tão plano** (ver §4).
- **O lançamento cria órbitas paralelas.** Os dois saem de ±120 mm com 0,5 m/s tangencial, em simetria de ponto e no mesmo
  sentido de órbita (`src/tools/bancada/lancamentos.ts:154,161,168`). Eles se perseguem: o 1º choque tem mediana de
  **1,8–2,0 s** e p10 de 0,5 s. A tela só usa o estilo `normal` (`src/tools/visao/batalha.ts:79`); `sliding`, `inclinado`
  e a mira da spec §5 não existem lá.
- **`arcade.giro.ar` = 0,6** (`data/tuning/arcade.ts:6`): o giro dura mais, mas sem encontros isso só estica a parte vazia.
  Os 14% de teto são esse efeito.

### C4. A rodada de 3 s é a partida inteira [Regra]

- `resultadoDaRodada` (`src/game/placar.ts:33-50`) encerra no primeiro `saiu` ou `parou`, como a WBO manda.
- `data/regras.ts` diz "3 pontos para vencer", mas a tela não chama `somarRodada`. O `Ciclo` congela no primeiro resultado
  (`src/tools/visao/vfx/ciclo.ts:22-28`), e R relança do zero.
- Na prática, o jogador vê **uma rodada de mediana 12 s (3 s sem o arcade) como a partida toda**, sem revanche nem virada.

### C5. O golpe que decide não é vendido na tela [Tela]

Levantamento de `src/tools/visao/`:

- **Câmera fixa** a (0; 0,42; 0,42) m, com FOV de 45° (`main.ts:64-68`). Um bey ocupa ~10% da altura da tela. Ela não segue
  os beys nem dá zoom no choque.
- **Hitstop só no fortíssimo**, com impulso ≥ 0,134 N·s (`data/vfx/impactos.ts:30`, `vfx/parametros.ts:38-42`).
  - O 1º choque tem mediana de 0,103 N·s, que é nível **médio**: sem hitstop, sem tremor e sem clarão.
  - Os limiares saíram de percentis do fato `contato` (amostrado a 200 Hz) em 40 duelos de física pura. Não saíram do fato
    `choque` da batalha.
  - O look padrão ("realista contido") ainda multiplica tremor, faísca e flash por 0,5–0,6 (`vfx/looks.ts:171-172`).
- **Sem som** (não há `AudioContext` em `src/`). A spec §6 pede o tom pelo RPM e o "tine" do metal.
- **Fim da rodada:**
  - No ring out há a explosão de VFX e um hitstop de 0,07 s (`vfx/emissor.ts:57-64`).
  - O sleep out não tem efeito nenhum.
  - Nos dois casos a cena congela e só o texto do HUD muda (`hud.ts:20-28`). Não há câmera lenta automática nem o "replay
    do golpe final" da spec §5.
- **Abertura e HUD:**
  - Não há "3, 2, 1, Go Shoot!". O sim começa no quadro em que a rodada é montada.
  - Não há barra de giro. O HUD é um bloco de texto de 13 px com uma linha inteira de atalhos.

### C6. Os tipos quase não se distinguem [F-ajuste, consequência de C1 a C3]

Duração mediana e ring out por par de tipos, classificados pela ponta: A = RF, R2F, LF e CS; D = WB e SD; S = ES, S, WD e FS.

| Par | pura: mediana / ring out | batalha: mediana / ring out |
|---|---|---|
| A × A | 7,2 s / 39% | 6,0 s / 50% |
| A × D | 1,7 s / 79% | 12,7 s / 33% |
| A × S | 3,0 s / 73% | 12,1 s / 42% |
| D × S | 3,3 s / **92%** | 20,8 s / 38% |
| S × S | 3,6 s / 72% | 11,9 s / 39% |

- Na física pura, **a defesa não defende**. O Rock Leone 145WB foi o 2º que mais saiu do estádio (14 ring outs, atrás do
  Dark Wolf com 15). Ataque × ataque é o par que **mais** dura, o contrário do esperado: com dois RF/LF rodando no mesmo
  sentido, eles se esbarram muito e saem pouco.
- O comportamento 5 da spec §7 ("Leone segura o centro e devolve o golpe") e o 22 ("stamina × stamina em minutos") não
  aparecem. A fidelidade de base confirma o 22: Libra × Leone tem mediana de 13,3 s contra ≥ 60 s
  (`docs/agentes/nuvem/fidelidade-antes-f949b4a.txt`).
- Com o arcade, todos os pares ficam parecidos: 33–50% de ring out e 6–21 s.

### C7. Um terço do perímetro é saída e o ring out raramente passa pela parede [F-ajuste, menor]

A arena compilada tem 3 saídas de 66° (198° de 360°, 55% do perímetro), e o centro tem de passar de 185 mm
(`raioFora`). No raio de 170–180 mm, a borda no meio da saída tem ~46 mm de altura, contra ~65 mm na parede (a 0°).
Na física pura, 68% dos duelos acabam pela saída e 4% por cima da parede. Pesa pouco perto de C1: com 3 m/s qualquer borda
cede. Volta a pesar se C1 for resolvida.

## 3. Propostas

### Física (decisão do dono + o processo de revisão: trilha, revisor, `npm run portao`, replays regerados)

| # | Proposta | Ataca | Esforço | Risco ao determinismo | O que medir para saber se deu certo |
|---|---|---|---|---|---|
| F1 | **Choque com duração**: terminar e testar o protótipo `origin/trilha/contato-com-duracao` (Hunt-Crossley em subpassos de 1/32 kHz, normal refeita a cada subpasso, então ela volta ao radial) | C1, C2 | alto (o relatório anterior lista o que falta: hash desligado, fato `contato`, teto arcade nos subpassos, custo de CPU) | médio: só `Math.sqrt`, mas muda o hash com a opção ligada; desligada tem de dar os mesmos replays (falta provar) | com `perda-giro.ts` e `medir.ts` pura: \|v\| depois < 1,5 m/s, voo p50 < 10 mm, ring out em 1,5 s < 25%, giro que fica p25 > 0,8, golpes por duelo > 3; fidelidade 22 (Libra × Leone ≥ 60 s) e 23 (Pegasus 25–75%); ticks/s |
| F2 | Alternativa barata a F1: **limitar o ângulo da normal bey × bey** ao radial (φ ≤ φmax) só para a parte normal do impulso, mantendo a do flanco para upper e smash | C1 | baixo a médio (`normal-contato.ts`, 1 constante) | baixo: soma e raiz, sem trigonometria nova (o cos φmax é constante) | o mesmo de F1; conferir que o comportamento 6 (upper levanta, smash afunda) continua |
| F3 | **Atrito no flanco por energia** (restituição energética de Stronge, ou μ que cai com a velocidade de escorregamento, que passa de 20 m/s no giro igual) | C2 | médio | baixo | giro que fica depois do 1º choque (pura) p25 > 0,8; `tombou` a < 100 ms do 1º choque perto de 0%; comportamento 2 (spin steal do L-Drago) preservado |
| F4 | **Conferir o centro do BB-10** com o real (fotos ou medida) antes de mexer. Se a tigela real tem declive até o centro, é dado de estádio (mapa de altura) | C3 | baixo para conferir, médio para refazer a grade | nenhum no sim (é dado), mas regera replays | fração do tempo perto > 15%, golpes por segundo > 1 e teto < 5% na batalha |

Ordem sugerida: F2 primeiro, como medida de quanto de C1 é o ângulo (barato e diz se F1 vale o custo). Depois F1 ou F3.
F4 em paralelo, porque é só pesquisa.

### Camada de jogo (arcade, regras e tela, sem tocar na física pura)

| # | Proposta | Ataca | Esforço | Risco ao determinismo | O que medir |
|---|---|---|---|---|---|
| J1 | **Melhor de 3 (ou 5) na tela** com `somarRodada`: placar acumulado, relançamento automático e tela de "vencedor da partida" | C4 | baixo (`src/tools/visao/`, `src/game/` já pronto) | nenhum (o sim não muda; cada rodada tem semente própria) | duração da partida (alvo: 30–90 s com o arcade), % de viradas |
| J2 | **Ritmo de abertura e fim**: "3, 2, 1, Go Shoot!", câmera lenta automática ×0,25 nos 0,5 s antes do fim e **replay determinístico do golpe final** (a spec §5 pede: refazer o sim da semente até o tick do fim é exato) | C5 | médio | nenhum: só visual; o replay usa o mesmo caminho dos replays de teste | teste de sensação com o dono; o replay tem de dar o mesmo hash do tick final |
| J3 | **Recalibrar os limiares do VFX pelo fato `choque` na variante batalha** (não pelo `contato` da física pura) e dar hitstop de 40–60 ms a partir do nível forte e ao **choque que precede a eliminação** (até 1,5 s antes) | C5 | baixo (`npm run vfx:impactos` adaptado + `data/vfx/impactos.ts`) | nenhum | % de rodadas com hitstop no golpe decisivo (alvo: > 80%) |
| J4 | **Câmera de transmissão**: segue o ponto médio dos beys, aproxima quando eles chegam a < 8 cm e treme no choque. Também a barra de giro por bey e o som pelo RPM (spec §6) | C5 | médio | nenhum | legibilidade (teste com o dono); tamanho do bey na tela > 20% da altura no choque |
| J5 | **Regra arcade de atração ao centro**: força horizontal pequena para o centro, proporcional ao raio, como `forcaChoque` em `RegrasArcade` (só a batalha liga). Faz o papel de uma tigela mais funda | C3 | baixo a médio (`src/sim/arcade.ts`, `arcade-contatos.ts`, `data/arcade.ts`, catálogo) | baixo: aritmética simples; entra no `hashMundo` só com a regra, como as outras | na batalha: tempo perto > 15%, golpes por segundo > 1, teto < 5%, ring out ainda 20–40% |
| J6 | **Estilos de lançamento e mira na tela** (`sliding`, `inclinado`, posição e direção de §5). O lançamento já é `LaunchParams`. Com uma CPU que mire contra o jogador, o 1º choque passa a ser escolha e não sorte | C3, C6 | médio | nenhum (o comando de lançamento já é determinístico) | 1º choque mediana < 1 s com mira de ataque; variedade de desfecho por estilo (comportamento 9) |
| J7 | **Rever os botões arcade que já existem.** `forca` 50 N dá 13% de ring out no 1º choque (`data/arcade.ts:29`), e `giro.ar` 0,6 só estica a luta vazia. Ajustar só depois de J5, senão volta a esticar o nada | C1, C3 | trivial (`data/tuning/arcade.ts`) | nenhum fora do hash da batalha | `medir.ts batalha`: o mesmo painel desta página |

Pacote mínimo de maior efeito por esforço: **J1 + J3 + J5**. J1 transforma a rodada curta em uma partida com virada, J3
faz o golpe decisivo ser sentido e J5 devolve os encontros que fazem uma luta ter meio. Nenhum toca a física pura nem a
fidelidade.

## 4. O que não consegui verificar

- **O BB-10 real é tão plano no centro?** Não achei medida. O platô de 18 cm sai do dump (`bb10.alturas.gerado.ts`), e não
  sei se a crista (Tornado Ridge, `data/tuning/crista-bb10.ts`) ou o declive real do centro foram achatados no pipeline.
  Também não sei se a largura de 66° por saída é a real.
- **A divisão de C2 entre o atrito do flanco e a raspagem da roda no chão** depois da inclinação. Para isso é preciso o fato
  `contato` por par no tick do choque. A ferramenta `src/tools/diag/saida/` tem a sombra velha (o LEIA-ME do `diag` avisa).
- **O protótipo `origin/trilha/contato-com-duracao` não foi rodado**: está fora do escopo de diagnóstico e não foi revisado.
- **Censura do teto de 90 s**: 14% dos duelos da batalha batem no teto, então a mediana real da batalha é um pouco maior que
  12,1 s. Nenhum duelo da física pura bateu no teto.
- **Só o lançamento `normal` e 3 sementes por par.** Os percentis por par de tipos têm de 3 a 48 duelos (D × D só 3) e
  servem de tendência, não de faixa. A classificação A, D e S pela ponta é minha.
- **A tela não foi aberta no navegador.** O levantamento de C5 é por leitura do código (`src/tools/visao/`), com as linhas
  citadas. O tamanho do bey na tela (~10% da altura) é estimativa geométrica.
- O "\|v\| depois" é o máximo dos dois beys, e o voo é o máximo dos dois, medido no fundo da ponta contra a altura do chão
  sob o centro (com o bey inclinado, superestima um pouco).

## Como reproduzir

```
node src/tools/diag/diagnostico-batalhas/medir.ts <pura|batalha|f75> <fatia> <fatias> <saida.jsonl> --teto 90
node src/tools/diag/diagnostico-batalhas/resumo.ts <saida*.jsonl>
node src/tools/diag/diagnostico-batalhas/perda-giro.ts <pura|batalha|f75> --sementes 1,2,3
```

Com 4 fatias em paralelo, cada variante levou de 2 a 5 min nesta máquina (4 núcleos). O `perda-giro.ts` leva ~1 min por
variante.
