<!-- claude---(fidelidade-decisoes) resultado da tarefa de diagnóstico da leva 3, 04-10-2026 -->
# fidelidade-decisoes: o que falha, por quê e o que decidir

Diagnóstico. **Nada de física, dado, tolerância nem `tests/fidelidade/trava.json` mudou.** Só entraram ferramentas novas em
`src/tools/diag/fidelidade-decisoes/` (tudo em memória) e este arquivo.

Carimbo das medidas: `5c63c7b` (master, relatório) e `b23df46` (ferramentas novas, mesma física). Comandos no fim.

## 0. Resumo em 12 linhas

1. A tabela do brief (03-10) já está velha em vários números. Hoje, no `5c63c7b`, `npm run fidelidade` dá **os testes 3, 9\*, 10 (solo), 10b e 21
   passando** e falhando 1, 2, 5, 7, 11, 12, 15, 16, 18, 22 e 23 (\*9: ver a tabela, §1). O 10 solo, que o brief dava como falha, passa: 3,0 a 7,0 voltas
   (Pegasus) e 4,3 a 9,9 (L-Drago) nas 5 sementes; o 10b dá 78% (39/50), não 68%.
2. **Três falhas são a mesma coisa: a RF não sai do centro (1, 11, 18).** A causa mais forte é a **Tornado Ridge**, cuja forma ninguém mediu: sem ela,
   o Pegasus fica em r = 99 mm (1–10 s; hoje 61). O 18 ainda tem um defeito de **métrica**: lançada a 1,5 m/s, a RF nunca chegaria à saída
   (precisa de ≥ 2,52 m/s com a crista, 1,79 sem).
3. **15 e 7 são, antes de tudo, métrica**: o 15 mede a altura do choque no quadro da Leone (que fica em ~21,5 mm porque o contato cai na faixa mais larga
   dela, esteja a roda a 15 ou a 19 mm); no quadro do Pegasus a altura sobe 1,89 mm (47% dos 4 mm). A roda do Pegasus **sobe** 4 mm de verdade.
4. **2 e 23** têm uma causa comum: a borracha da L-Drago se comporta como metal (com ou sem contato macio ligado) e a L-Drago perde giro nos choques.
   A métrica do 2 está degenerada (controle negativo): proposta no §4.
5. **5, 22 e 23 têm a mesma raiz: o choque instantâneo.** No 1º contato de Libra × Leone cada bey perde de 800 a 1600 rpm (30–50%) na sequência (nas 3 sementes medidas tick a tick, num único tick), e o mesmo
   choque costuma ser o ring out (7 de 8 duelos). Vale também para o coice do alvo (Δv 2–2,6 m/s para 0,7 m/s de aproximação).
6. **12 e 16 são de modelo e de dado, respectivamente.** A ponta de esfera não se ergue sozinha (a WB fica em 8,5° por 30 s; a ES cresce de 15° a 16,4°), e o
   eixo da ES nunca limita porque μ·raioGiro é 11,6× menor que μi·raioInterno.
7. Aviso de método: **conserto que "faz o teste passar" é calibração ao alvo** (a regra 3 de `docs/agentes/LEIA-ME.md` proíbe). Cada opção abaixo diz se
   tem uma fonte independente do teste; as que não têm vão como pergunta ao dono, não como recomendação.

## 1. Situação hoje (comando: `npm run fidelidade`, carimbo `5c63c7b`, ~35 min de relógio, 4 trabalhadores)

| # | medida hoje | brief (03-10) | limite | passa | tipo | grupo |
|---|---|---|---|---|---|---|
| 1 | 7–9 pétalas; r médio 85 / 104 / 90 / 84 / 77 mm | 71–87 mm | ≥ 4 e r ∈ [100, 150] | **não** (só a semente 2) | dado (crista) | A |
| 2 | com borracha −4,20 rad/s por choque (n 324) × metal −4,80 (n 1007) | −5,54 × −6,36 | > 0 e ≥ 2× | **não** | modelo + métrica | B |
| 3 | coice 1,97 (igual) × 0,33 m/s (oposto); ganho 0% × 48% | passa | ≥ 1,3× nos dois | sim | — | — |
| 5 | Pegasus alvo 80,4 × Leone alvo 97,3 mN·s: **0,85×** (Δv) | 0,61× | ≥ 1,25× | **não** | modelo + fonte | C |
| 7 | inclinação sobe ≥ 5° em 3/5 (Pegasus) e 4/5 (L-Drago); precessão acelera em 1/5 e 1/5 | sobe 0–29° | ≥ 5° e precessão acelera | **não** | métrica + modelo | D |
| 9 | normal 19,8 s, ring out 33% (sliding e fraco: ver `.fidelidade/relatorio.txt`) | passa | ≥ 1,25× ou 20 pontos | ver nota | — | — |
| 10 | solo: Pegasus 3,0–7,0 voltas, L-Drago 4,3–9,9 (todas ≥ 2) | "às vezes ao contrário" | ≥ 2 voltas | sim | — | — |
| 10b | 78% (39/50; Wilson 95%: 65–87%); 81% em 200 (75–86%) | 68% | ≥ 70% | sim | — | — |
| 11 | RF 63, LF 128, WB 89, ES 51 mm | 72, 134, 93, 57 | RF e LF > WB + 10; WB > ES + 10 | **não** (só a RF) | dado (crista) | A |
| 12 | WB 8,5° e ES 14,9° aos 10 s; nenhuma volta a < 3° | 8,7–9,5° e 13–15° | WB volta | **não** | modelo + métrica | D |
| 15 | roda 15 mm: choque a 22,01 mm; 19 mm: 21,10 mm; **−0,91 mm** de 4 | 21,15 → 21,11 | sobe ≥ 2 mm | **não** | métrica | C |
| 16 | presa/solta **1,000×**; eixo limita em 0% dos ticks | 1,000× | ≥ 1,1× | **não** | dado | D |
| 18 | parede devolve (3/3); nenhuma saída elimina (0/3) | idem | sai pela saída certa | **não** | métrica + dado | A |
| 21 | 15 ring out, 35 sleep out, 0 teto (50) | passa | sem teto | sim | — | — |
| 22 | P×L mediana **27,6 s** (200); Libra × Leone **13,3 s** (10) | 28,0 / 13,3 | [3, 40]; ≥ 60 s | **não** (só L×L) | modelo | C |
| 23 | Pegasus **92%**, L-Drago **8%** (200) | 84% / 17% | 25–75% | **não** | modelo | B/C |

Nota sobre o 9: o teste ainda rodava quando esta seção foi escrita; o número final está no fim do arquivo (§7).

## 2. Por grupo de causa

### Grupo A: a RF não vai para fora (1, 11, 18)

**Medida** (`rf-centro.ts`, Pegasus sozinho, 5 sementes, 10 s, variantes só em memória; "r 1–10 s" é a conta do teste 11):

| variante | r 0–5 s | r 1–10 s | r 6–10 s | pétalas 0–5 s | vida (3 sementes) |
|---|---|---|---|---|---|
| dado (hoje) | 88 mm | **61** | 37 | 9/7/8/8/7 | 38–49 s |
| sem a Tornado Ridge | 101 | **99** | 101 (r máx 142) | 8/9/9/8/8 | 56–64 s |
| ressalto de 2,12 mm (a outra forma de crista do repositório; 3 sem.) | 88 | 59 | 34 | 9/8/8 | — |
| raioGiro × 3 (0,1 → 0,3 mm; a "estimativa real" do dado é 0,1–0,5 mm) | 94 | **91** | 93 | 9/7/8/8/8 | 29–37 s (alvo 20–69 s: cabe) |
| face 2,05 / 1,73 mm (3 sem.) | 93 / 88 | 70 / 84 | 52 / 84 | 9/9/8 e 9/8/8 | — |
| μ da ponta × 1,25 / × 0,75 (3 sem.) | 84 / 106 | 61 / 83 | 45 / 59 | — | — |
| tracaoPonta 2 / 0,5 (arcade, 3–5 sem.) | 78–81 / 115 | 74–76 / 114 | 76 / 111 | **4–7 / 5–6** | — |

- `diag-rf.ts` (semente 1, 1–10 s): de 1 a ~6 s a RF bate na crista (r máx 120, 120, 120, 119, 118, 116 mm: sobe até o ressalto e volta; 10 a 21 choques da
  ponta a ±50 ms em cada máximo até 3,7 s), depois "rola sem deslizar" (deslizamento 0,03 m/s) e fica a < 75 mm até o fim. Sem crista ela não tem essa parede e fica na rampa
  (r ≈ 100–140 mm).
- A flor (pétalas) é robusta: 7 a 9 em todas as variantes menos na tração (a tração mexe na flor, não no raio). O que falta no teste 1 é só o raio.
- Vários dos botões mexem 20–30 mm com 3 sementes e voltam com 5: a RF é **sensível e caótica**. Só a crista (+38 mm) e o raioGiro × 3 (+30 mm) passam
  do ruído em 5 sementes.
- **18, o defeito é de métrica**: `saida-rf.ts` lança a RF do centro rumo a cada saída. A 1,5 m/s ela chega a r = 140 mm e para (a energia pedida seria só
  0,66 m/s, Δh = 22,2 mm), porque a ponta de borracha (μ 0,80) freia a translação: v²/(2·μ·g) = 143 mm, que é o r máximo medido. Sai a partir de **2,52 m/s** (dado)
  ou **1,79 m/s** (sem crista); a 4 m/s sai pela saída certa nas 3 (e a 2,5 sem crista). A "parede devolve" já passa (3/3).

**Tipo:** *dado* (a forma da crista não tem medida: 2,12 mm é "resumo de busca", flancos 2,5 e 17 mm; o raioGiro de design está abaixo do real; a face da RF não tem
medida física) e, no 18, *métrica* (1,5 m/s não tem fonte).

**Opções**

| | o que muda | arquivos | risco | toggle? |
|---|---|---|---|---|
| A1 | medir a crista no dump 3DS do dono e trocar o `design` por `stl`/medida | `data/tuning/crista-bb10.ts`, `data/estadios/bb10.ts` (campo `crista`) | todo duelo e solo no BB-10 muda: recalibrar as pontas, regerar os 6 replays | a crista já é opcional no dado (`crista` ausente = a variante `sem-crista`); falta um interruptor de tuning |
| A2 | raioGiro da RF no meio da estimativa real (0,1 → 0,3 mm) | `data/parts/tips/rf.ts` (a faixa já comporta) e `data/tuning/calibracao.ts` | muda Pegasus (vida 29–37 s, no alvo 20–69), P×L e a variedade; replays | sim (valor de tuning, 1 linha) |
| A3 | teste 18 a ≥ 3 m/s ("lançamento forte") ou "velocidade de saída" medida na bancada | `tests/fidelidade/solo.fid.ts` + `npm run trava:fidelidade` | zero na física; **mexe em limite travado: só com OK do dono** | n/a |

**Recomendação:** A3 primeiro (é só pergunta ao dono). Depois **A1**, porque a crista é o maior efeito e é *dado sem fonte*: medir é a única opção com base independente
do teste. A2 só se o dono confirmar que o 0,1 mm foi escolha de jogo e não dado: hoje está no piso da estimativa real, então levá-lo ao meio é defensável
sem olhar o teste, mas é calibração se for feito *por causa* dele. **Não** usar tração nem μ: mexem na flor e são ruído.

### Grupo B: borracha e giro (2, parte do 23)

**Medida** (`borracha-giro.ts`, Pegasus × L-Drago, 20 sementes, 20 s; média ± erro padrão por sequência de choque, giro do lado da L-Drago):

| | todas as sequências | metal × borracha | metal × metal |
|---|---|---|---|
| L-Drago com borracha | −9,08 ± 1,38 rad/s (n 172) | **−8,05 ± 2,47** (n 62) | **−8,48 ± 1,19** (n 95) |
| controle todo de metal | −6,75 ± 1,01 (n 248) | — | −6,03 ± 0,86 (n 232) |
| com borracha, **contato macio ligado** | −7,18 ± 1,14 (n 211) | −5,91 ± 1,69 (n 66) | −5,65 ± 1,16 (n 127) |

(O teste inteiro, 50 sementes, deu −4,20 × −4,80. A diferença entre as duas rodadas mostra o tamanho do ruído: ±1–2 rad/s.)

- **A borracha não faz diferença nenhuma**, nem com o contato macio: metal × borracha e metal × metal ficam dentro de 1 erro padrão. O motivo já está nos
  limites conhecidos (a borracha não comprime; o especulativo rígido a para antes). O ganho de giro por contato com a roda de borracha (o fenômeno) não existe no motor.
- **A métrica está degenerada.** O teste hoje (`giro.fid.ts`, `479226c`, decisão do dono de 02-10) é `mb > 0` e `mb ≥ 2·max(mc, 0)`. Com o controle
  negativo, a segunda cláusula vira `mb ≥ 0`: só importa o sinal. Ou seja, **a métrica "pendente" do brief já está no código**; o problema é que ela não mede
  "2×" quando as médias são negativas. Veja a proposta no §4.
- 23: no duelo, quem morre primeiro por giro é a L-Drago, por pouco: o Pegasus ainda tem 56–224 rpm quando ela chega ao piso de 48 rpm (sleep out em ~29 s,
  16–43 sequências de choque). Sozinhos, a L-Drago dura *mais* (51,2 s × 43,8 s na calibração). A perda extra da L-Drago está no contorno contra a tigela
  (`docs/agentes/nuvem/giro-ldrago-resultado.md`: 737 rpm no talude só da borracha, em 8 s) e nos choques; é a trilha `perda-de-giro`, não repito.

**Tipo:** *modelo* (borracha sem deformação) para o fenômeno; *métrica* para o jeito de contar.

**Opções**

| | o que muda | arquivos | risco | toggle? |
|---|---|---|---|---|
| B1 | borracha que comprime de verdade: sub-passos no choque ou especulativo macio (já na lista da v1.1) | `src/sim/preparar.ts`, `macio-par.ts`, `restituir.ts`, `contato-beys.ts` | alto: solver, portões, replays e a vazão (2 kHz) | sim: `contatoMacio.ligado` existe e hoje não muda o choque |
| B2 | trocar a métrica do 2 (§4) | `tests/fidelidade/giro.fid.ts` + trava | zero na física; limite travado: OK do dono | n/a |
| B3 | atrito da borracha (0,6–1,2) mais alto | `data/fisica.ts` | é **calibração ao alvo**; e não resolve (o atrito de Coulomb não cria compressão) | — |

**Recomendação:** B2 agora (decisão barata, destrava o 2 como conferência honesta); B1 fica para a v1.1 e só vale se o dono quiser o fenômeno. B3 não.

### Grupo C: o choque instantâneo (5, 15, 22 e o 23)

**5. O alvo Leone leva *mais* coice, não menos** (`choque-coice.ts`, atacante Pegasus lado 0, 30 sementes, 20 s; bate com o teste: 97,3 e 80,4 mN·s):

| alvo | Δv do alvo | (ao longo da linha dos centros / transversal) | m·Δv | Σ jn | aproximação | normal acima da horizontal (média / máx) | pontos com normal ≥ 55° |
|---|---|---|---|---|---|---|---|
| Leone | 2,60 m/s | 1,54 / 1,97 | 97,3 mN·s | 94,4 | 0,68 m/s | 15,9° / 69,8° | 8% |
| Pegasus | 2,22 m/s | 1,27 / 1,68 | 80,3 mN·s | 78,7 | 0,69 m/s | 12,1° / 44,7° | 0% |

- Δv é 3,2–3,8× a velocidade de aproximação: o coice vem da **energia de giro** liberada no choque, não da energia de translação.
- Contrafactuais (30 sem., 12 s): restituição metal × metal 0,5 → 0,3 dá 86,1 × 81,9 (**0,95×**); atrito 0,35 → 0,15 dá 107,8 × 77,4 (0,72×). Então a diferença
  vem do **contorno** (8% dos pontos de contato na Leone têm a normal a mais de 55° da horizontal, máx 70°; o motor tem um teto de 60° para essa normal e não investiguei como ele age aqui) e da restituição, não do atrito.
- O "molde de 6 cilindros" da Rock é uma **reentrância**; o motor usa a silhueta externa por ângulo e um corpo rígido único, então ela não existe.
- **Tipo:** *modelo* (silhueta, rígido, choque instantâneo) e *fonte* (a base é uma frase da Beywiki, confiança média, e o brief diz "menos coice").
- **Opções:** C5a manter e perguntar ao dono se a fonte basta; C5b contorno com reentrância/folga (pipeline de contornos, `src/sim/contato-beys.ts`, muda
  todo choque, recalibra, regera replays; atrás de toggle por bey); C5c coeficiente de absorção por roda (a Leone com e menor): é fudge e é calibração ao alvo.
  **Recomendo C5a:** a razão passou de 0,61 para 0,85 sem ninguém mirar nisso, o que mostra que o número ainda se mexe com a física; não vale fixar um
  conserto antes de resolver o choque instantâneo.

**15. A variante mexe, a métrica olha o quadro errado.**
- `roda-altura.ts`: o contorno compilado com a roda a 15 e a 19 mm sobe **exatamente 4,0 mm** (faixa de maior raio, 22,90 mm: y0 14,5 → 18,5 mm; massa igual, l 18,06 → 21,97 mm).
  O teste não é inerte.
- `roda-choque.ts` (8 sem., 3 choques): altura do choque no quadro da **Leone** 21,54 → 21,59 mm (+0,06); no quadro do **Pegasus** 17,37 → 19,27 mm (**+1,89 mm, 47%**
  dos 4 mm). Os pontos na Leone caem em 17,76 / 19,76 / 20,76 / 21,76 / 23,76 mm: é a quantização de 1 mm do contorno, e a maior parte em 21,76 mm, a faixa mais larga
  da Leone, que as duas rodas alcançam.
- **Tipo:** *métrica* (referencial). A "altura em que a roda bate" vista do atacante sobe quase os 50% que o teste pede; vista do alvo, o contato é decidido pela faixa mais larga do alvo.
- **Opções:** C15a medir no quadro do atacante (47% → falha por 3 pontos percentuais, e o limite está na trava: não afrouxar); C15b medir a **faixa de sobreposição**
  (menor y onde os dois contornos se tocam) em vez do ponto de contato; C15c deixar. **Recomendo C15b + pergunta ao dono**, porque é o que o texto da fonte diz
  ("em que altura a roda bate"), e porque porque o limite se poderia estimar antes de rodar, a partir das faixas dos dois contornos (não fiz essa conta).

**22 e a raiz comum** (`duelo-duracao.ts`, Libra × Leone, 8 sementes; `--serie` dá tick a tick):
- Todos os duelos terminam no **primeiro contato** (1 sequência de choque, de 3 a 8 ms): 7 de 8 em ring out, 1 em sleep out; o contato só vem aos 8–38 s.
- Na sequência do 1º choque cada bey perde de 800 a 1700 rpm: ex. semente 2, 3380/3201 → 1818/1445 rpm em **um tick** (0,5 ms), ~45%; semente 1, 2106/2150 → 457/1153.
- Com **todos os atritos bey × bey em zero** (`--sem-atrito-bey-bey`) a semente 1 fica igual (2106 → 492 no tick do choque) e nas outras a perda da sequência cai só 27–45%
  (ex. semente 3: 3648 → 2043 com atrito, → 2547 sem): cerca de **dois terços da perda sobram sem atrito, então vêm do torque da normal nos flancos do contorno**
  (dentes e aletas) somado ao choque instantâneo. Com o atrito metal × metal em 0,2 ou 0,1 a perda continua de 1000–1400 rpm.
- **Tipo:** *modelo* (choque instantâneo; sem atrito de giro entre beys; contato de 0,1–0,5 ms comprimido num tick). O 22 passa para P×L (27,6 s) e só falha
  para L×L; ele é efeito, não causa. O 23 (92% × 8%) também: a diferença de 1–3 s no fim do sleep out decide, e qualquer perda por choque a favor do lado de metal desequilibra.
- **Opções:** C22a choque com duração (sub-passos de 4–8 durante o contato bey × bey; `src/sim/mundo.ts` + `impulsos.ts`; muda o hash, replays, vazão; dá para pôr atrás de
  uma `ConfigContato.subPassos` desligada); C22b limite de torque da normal no flanco (cap parecido com o dos 60°); C22c nada: é o limite conhecido "choque instantâneo".
  **Recomendo C22a como a próxima grande frente de física (v1.1)**, junto com o B1: a mesma peça (tempo de contato) conserta a borracha, o coice e o ring out do primeiro choque.
  Antes disso, `docs/agentes/nuvem/perda-de-giro.md` e `ganho-giro.md` já olham o mesmo ponto pelo lado arcade.

### Grupo D: ponta de esfera e eixo da ES (12, 16, 7)

**12.** (`recupera.ts`, o lançamento do teste, semente 1, 30 s):

| bey | 3 s | 9 s | 15 s | 30 s | nutação |
|---|---|---|---|---|---|
| WB, inclinação com a vertical (com a normal) | 13,5° (11,6°) | 8,2° (5,4°) | 8,2° (6,3°) | **8,8° (6,9°)** | 0,0° |
| ES | 14,6° (12,5°) | 14,9° (12,6°) | 15,3° (15,0°) | **16,4° (14,4°)** | 0,0° |

- A inclinação **estaciona** (WB) ou **cresce** (ES): é uma precessão estável, sem nutação para amortecer. A ES crescer devagar é o que a fonte diz ("recupera mal"). O que não
  bate é a WB: o brief diz que ela recupera.
- A física de uma ponta de esfera deveria se erguer sozinha (Jellett; `arcade-estabilidade.ts` até evita a firmeza nas pontas bola e afiada porque "a física decide").
  No plano liso (`--plano`) a WB cai só de 11,4° para 10,5° em 15 s (0,06°/s, uns 170 s para sumir); raioGiro × 5 e × 20 e μ × 0,5 e × 2 **não** ajudam (× 20 piora: 26,6° aos 15 s).
- **Hipótese não provada:** a bola rola sem deslizar, e a erguida de Jellett é da faixa deslizante. Falta medir a velocidade de deslizamento do contato (`diag-rf.ts` imprime
  para a plana; para a bola é conta nova).
- Mesmo que ela voltasse, o teste mede "< 3° com a **vertical**" por 0,5 s; a WB no ressalto fica a ~6° da **normal**: o referencial também é duvidoso.
- **Tipo:** *modelo* (falta o mecanismo de erguer) e, em segundo lugar, *métrica* (vertical × normal).
- **Opções:** D12a amortecimento/atrito de rolamento no contato da bola (`src/sim/tips/bola.ts`, `contensou.ts`), atrás de toggle; D12b liberar a firmeza do arcade para a bola
  da WB (o dono vetou na Ray Stryker em 04-10: "vc estragou o comportamento"; só valeria por bey); D12c referenciar à normal. **Recomendo D12a**, e antes dele a medida
  do deslizamento (meia hora de trabalho) para saber se o conserto é mesmo "falta de deslize".

**16.** (`ponta-es.ts`, Libra, 1–21 s, só em memória; μ·raioGiro e μi·raioInterno em mm):

| raioGiro × | eixo | μ·rg | μi·ri | presa/solta |
|---|---|---|---|---|
| 1 (0,055 mm, hoje) | dado | 0,0151 | 0,1750 | **1,000×** |
| 5,5 (0,3 mm, topo da faixa) | dado | 0,0828 | 0,1750 | 1,000× |
| 5,5 | piso (0,05 × 0,5 mm) | 0,0828 | 0,0250 | 1,129× |
| 12 | piso | 0,1807 | 0,0250 | 1,337× |
| 20 (fora da faixa) | dado | 0,3012 | 0,1750 | 1,196× |

- O eixo só limita se μi·ri < μ·rg. Com o raioGiro de design (0,01–0,3 mm) e o eixo no meio da faixa, **nunca**. A ES só passa 1,1× com o raioGiro no topo da faixa **e** o
  eixo no piso da faixa (1,129×); e o ganho vem de a **presa** passar a perder mais (234 rad/s em 1–21 s, contra 204 hoje), não de a solta perder menos (207).
- **Tipo:** *dado*: o raioGiro de design (`fonte('design')`, "a ponta gasta menos giro") torna o eixo irrelevante. Não é falha de código (`ponta-solta.ts` está certo).
- **Opções:** D16a raioGiro da ES no meio da estimativa real (0,05–0,3 → ~0,17 mm) **e** μi·ri no piso: `data/parts/tips/es.ts`; recalibrar a Libra (alvo 60–200 s; hoje 95 s), regerar replays;
  toggle: tuning. D16b o teste compara com uma ponta presa de mesmo raioGiro, que só difere se o eixo limitar: trocar a "presa" por uma de μ_chão alto (métrica; trava).
  D16c ponta solta com grau de liberdade próprio (descartado em `ccc8e51`: rígido demais a 2 kHz). **Recomendo D16b se o dono quiser manter o design da ES; D16a se ele quiser o dado real.**

**7.** (`fim-de-vida.ts`, Pegasus semente 1, 38,4 s; giro crítico 2·√(m·g·l·I1)/I3 = 37 rad/s):
- De ~80 a 47 rad/s a inclinação **oscila de 2° a 22°** (±8° em 0,5 s) e a precessão fica entre −5 e +5 rad/s; a 47 rad/s (perto do crítico) ela salta a **35–37°**
  de uma vez e a roda passa a raspar. Não há subida gradual para o teste ver: o `ler()` compara a média de 0,2 s (400 ticks) no começo e no fim de 2 s de oscilação caótica.
- Nas 10 corridas: subida ≥ 5° em 3/5 (Pegasus) e 4/5 (L-Drago); precessão que acelera em 1/5 e 1/5; roda raspa em todas.
- **Tipo:** *métrica* (janela curta sobre sinal caótico) e *modelo* (o salto é a instabilidade do pião rígido sem a transição gradual de uma ponta que rola).
- **Opções:** D7a janela maior/mediana em vez da média de 0,2 s (trava); D7b suavizar o contato (o mesmo D12a); D7c deixar. **Recomendo D7a, depois D12a**; é o de menor valor.

## 3. Agrupamento

| causa comum | comportamentos | observação |
|---|---|---|
| Tornado Ridge sem forma medida + raioGiro de design (RF) | 1, 11, 18 (+ parte do 7 nos Pegasus) | uma medida (a crista) resolve 1 e 11 |
| Choque instantâneo (sem duração de contato) | 5, 22, 23 | e 2 (borracha não comprime) |
| Métrica com referencial ou janela ruins | 15, 7, 12 (parcial), 18 (parcial), 2 | só mudam com OK do dono (trava) |
| Dado de design que anula o mecanismo | 16 (eixo da ES), 1 (raioGiro da RF) | as duas são `fonte('design')` abaixo do real |
| Ponta de esfera sem erguer-se | 12 (+ 7) | modelo novo |

## 4. Proposta de métrica para o 2 (pendente)

O brief propõe trocar "ganha giro em ≥ 20% dos choques" por "giro médio ganho por choque com borracha ≥ 2× o do controle de metal". Isso **já está em
`tests/fidelidade/giro.fid.ts`** (commit `479226c`, 02-10). O que falta é que com as duas médias **negativas** (−4,20 e −4,80 hoje) "≥ 2×" não quer dizer nada:
`mb ≥ 2·max(mc, 0)` colapsa para `mb ≥ 0`, e uma borracha que *perdesse* o dobro passaria se o controle perdesse mais ainda. Opções, em ordem de preferência:

1. **Diferença com margem e erro:** `mb − mc ≥ +2 rad/s` e `mb − mc ≥ 2·EP`, onde EP é o erro padrão da diferença (hoje +0,6 rad/s, EP ≈ 1,7 rad/s com 20 sementes). Lê-se "a borracha
   rende pelo menos 2 rad/s por choque a mais que o metal". O 2 é só uma pergunta: **quanto?** (a fonte da L-Drago não dá número).
2. **Razão das perdas:** `|mb| ≤ 0,5·|mc|` quando `mc < 0` (hoje 0,875). Mantém o "2×" do dono onde ele faz sentido.
3. **Só o sinal** (o que o código já faz, na prática): honesto, mas não separa a borracha.

Em todas: calcular em **≥ 100 sementes ou ≥ 400 sequências por braço** (hoje 324 e 1007 com 50 sementes, EP ≈ 0,6–1 rad/s, ainda largo), e comparar só
**sequências metal × borracha com metal × metal** (não misturar as sequências de metal × plástico, que perdem 15 a 40 rad/s e são raras). Mexer nisso é mexer na trava: `npm run trava:fidelidade` só com OK dele.

## 5. Ordem recomendada

1. **Perguntas ao dono (§6)** e o OK para trocar métricas (18, 15, 2; talvez 7 e 12). Custo zero na física, mas precisam do `npm run trava:fidelidade`.
2. **A1:** medir a Tornado Ridge no dump do dono (a maior alavanca em 1 e 11, e muda o raio de todos os beys).
3. **Medida do deslizamento da bola** (12) e **sub-passos no choque** (C22a / B1) como protótipo atrás de toggle desligado: é a frente de física com mais comportamentos atrás (2, 5, 22, 23).
4. **D16a ou D16b**, conforme a decisão do dono sobre o design da ES.
5. Deixar 7 por último.

Nenhuma delas precisa mexer nos portões analíticos. As que mudam física (A1, A2, C22a, D12a, D16a) exigem `npm run replays:regerar` e recalibrar as pontas; todas cabem atrás de toggle
desligado, e com o toggle desligado o hash e os replays não mudam.

## 6. Perguntas para o dono (não decidi nenhuma)

1. **Tornado Ridge:** posso medir a forma no dump 3DS (altura, flancos, raio)? Se não houver dado, mantém-se o "resumo de busca" de 2,12 mm? (decide 1 e 11)
2. **raioGiro de design (RF 0,1 mm, ES 0,055 mm):** foi escolha de jogo (gastar menos giro) ou dado? Se a escolha for dele, os comportamentos 1 e 16 seguem "falha de design" e o
   critério deve mudar; se for dado, vale levar ao meio da estimativa real e recalibrar.
3. **Teste 18:** lançar a ≥ 3 m/s (ou medir a velocidade mínima de saída) em vez de 1,5 m/s?
4. **Teste 15:** medir a sobreposição dos contornos (ou o quadro do atacante) em vez da altura no quadro da Leone?
5. **Teste 2:** qual a opção do §4, e quantos rad/s por choque contam como "a borracha rouba giro"?
6. **Choque com duração (sub-passos):** é a próxima grande frente de física (v1.1)? Ela é a causa comum de 2, 5, 22 e 23.
7. **Ponta de esfera da WB:** o comportamento 12 vale como previsão do dono ("a WB recupera") ou a "recuperação" da fonte é só qualitativa?
8. **Teste 5:** a frase da Beywiki (confiança média) basta para travar "1,25×"? A razão já mexeu de 0,61 para 0,85 sem ninguém mirar nela.

## 7. Como reproduzir e o que custou

Todas as ferramentas começam com o carimbo (`rotulo(carimbar())`), não mexem em `data/` nem em `src/sim`, e têm o uso no cabeçalho. Em `src/tools/diag/fidelidade-decisoes/`:

| comportamento | comando | custo |
|---|---|---|
| 15 | `node src/tools/diag/fidelidade-decisoes/roda-altura.ts` e `roda-choque.ts --sementes 8 --choques 3` | ~15 s |
| 16 | `ponta-es.ts --sementes 2 --fatores 2,4,5.5` | ~1,5 min |
| 1, 11 | `rf-centro.ts --sementes 5` (`--bey`, `--teto`, `--so`) | ~1 min |
| 18 | `saida-rf.ts` | ~30 s |
| 5 | `choque-coice.ts --sementes 30 --teto 20` (`--mm-rest`, `--mm-atrito`) | ~1,5 min |
| 2 | `borracha-giro.ts --sementes 20 --teto 20` (`--macio`) | ~100 s |
| 12 | `recupera.ts` (`--plano`, `--rg K`, `--mu K`) | ~20 s |
| 7 | `fim-de-vida.ts <bey> --semente 1 --ultimos 14` | ~5 s |
| 22, 23 | `duelo-duracao.ts <A> <B> --sementes 8 [--serie] [--mm-atrito X] [--sem-atrito-bey-bey]` | ~20 s |
| 10b | `orbitas.ts --sementes 200` | ~40 s |

Relatório base: `npm run fidelidade` no `5c63c7b` (`.fidelidade/relatorio.txt`, não commitado; o resultado do teste 9 e o tempo total estão no fim, abaixo).
Fora do que a bancada mede ficou: o deslizamento da ponta de esfera (hipótese do 12), a forma da crista (precisa do dump) e qualquer conserto.
