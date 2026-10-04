<!-- claude---(arcade-status) -->
# Status do modo Arcade: 4 soluções, 2 protótipos e a recomendação

Tarefa na nuvem `arcade-status` (brief de 04-10-2026). Pedido do dono: "stamina faz o bey durar mais; defesa reduz o dano e a
pancada que ele toma (recoil); ataque aumenta o dano e o recoil que o bey adversário toma; e dá pra colocar mais um 'speed',
que é definido pela ponta." Nada muda no padrão do jogo: o toggle novo `arcade.status.modelo` vem em 0 (= hoje).

Convenções: ρ_i = o quanto o bey i apanha do bey j; jn = impulso normal do par (N·s); Δω em rad/s; Δv em m/s; "o laço da
física" = o passo do sim (só + − × ÷ e sqrt, regra 7). Atributos adimensionais, faixa 0,6–1,6, 1 = neutro.

## 1. Resumo

**Recomendação: solução 2** (parcela do impulso ρ = 2·ATK/(ATK+DEF), STA = a vida em segundos, ATK sem o termo da ponta, SPD pela ponta),
entregue como protótipo atrás do toggle `arcade.status.modelo` (0 = hoje, 1 e 2 implementados; o padrão do jogo não mudou).

| solução | em uma linha | prototipada | efeito medido (6 sementes, 46 pares) |
|---|---|---|---|
| 1 razão única | ATK/DEF contados uma vez (dano + recuo √ρ), STA só pelo ajuste, SPD pela ponta | sim | 100–0 54% → 48%; desvio dos tipos 13% → 11% |
| **2 parcela do impulso** | ρ ∈ (0, 2), vida = STA × mediana, ATK sem ponta, SPD pela ponta | **sim** | 100–0 54% → 48%; desvio dos tipos 13% → 7% (no piso do ruído, §5); duração 15,0 → 16,2 s |
| 3 tipo + vantagem | base do tipo (orçamento 3,15), ρ × V(tipo) explícito | não | — |
| 4 massa efetiva | status viram massa/inércia no solver | não | — |

O que descobri (seção 2 e 5, com os comandos na 7):
- **A dupla contagem é real e mede-se**: tirar o ATK/DEF da batida física derruba a assimetria do choque Pegasus × Libra de 2,2–2,5× para
  1,4× (modelo 1) e 1,1× (modelo 2): **a aceitação "o Libra perde ≥ 2×" da spec só vale hoje por causa dela**. A STA entra ao quadrado:
  a vida física tem razão 1,84 entre extremos; vida × STA, 4,90.
- **SPD pela ponta**: o braço de contato (raio do apoio; raio·sen 10° em bola e afiada) correlaciona **0,95** com a velocidade medida de 46 beys sozinhos.
- **Nenhum dos dois protótipos conserta os 100–0** (54% → 48%, dentro do ruído), e neutralizar só a DEF de todos também não os tira (61% →
  52%; o espalhamento das taxas cai de 32% para 27%). **Hipótese, não medida:** o resto do desbalanceamento vem da física (massa, ponta,
  contorno) ou de ATK e STA; o controle que separa isso (ATK = DEF = STA = 1) não foi rodado. O modelo 2 aproxima os tipos, mas a diferença
  para o modelo 1 e para hoje está no limite do ruído (§5).
- **O triângulo não nasce dos status** (ataque ≥ todos em todos os modelos). O brief e a spec v2 escrevem sentidos opostos do ciclo.
- Custo: ~71 min de CPU de medida (acima das 20–30 do brief; o exemplo do brief custaria mais).

## 2. Como é hoje (lido no código, com os números)

| status | onde entra | fórmula de hoje |
|---|---|---|
| ATK, DEF | dano extra do choque, `arcade-jogo.ts` `aplicarDano` | Δω_i = escalaDano·jn·rampa·ATK_j/DEF_i (escalaDano 500 rad/s por N·s; teto 20% do giro de lançamento por sequência) |
| ATK, DEF | **de novo**, na perda física da batida, `arcade-contatos.ts` `ganchosDeGiro` (`batida`) | fração que fica da perda de giro do contato bey × bey = min(1, giroPancada·ATK_j/DEF_i), giroPancada 0,6 |
| STA | perda passiva, `arcade.ts` `perdaPassiva` + `compilar-arcade.ts` `comArcade` | multiplica o arrasto do ar e a fração da perda da ponta por 1/(hp·STA) |
| (nada) | recuo (recoil) | o teto do choque (45 N) é igual para todos; só o golpe (Bloqueio/Desvio) mexe no `coice` |
| (nada) | SPD | não existe; a velocidade vem sozinha da física da ponta |

De onde saem ATK, DEF, STA (`src/content/atributos-arcade.ts`): ATK = μ da ponta × raio de contato (mm) [× 0,3 em bola e afiada]
+ 3·irregularidade da roda; DEF = massa/40 g × (1 + borracha do contorno) ± 0,2 pela forma da ponta; STA = vida em s do giro de
500 rad/s (perda do ar + da ponta, a mesma conta do sim). Cada bruto vira 0,6–1,6 em linha reta entre duas âncoras, mais um
empurrão de 0,2 do tipo oficial.

### Os achados da revisão, confirmados

1. **Dupla contagem de ATK/DEF.** Choque controlado (Storm Pegasus a 0,3 / 0,6 / 1 m/s no Flame Libra, rampa vencida, chão
   plano; `tests/sim/arcade-dano-cena.ts`): hoje o Libra perde 2,36× / 2,45× / 2,24× o giro do Pegasus. Tirando só o ATK/DEF
   da batida física (modelo 1, mesma escalaDano), cai para 1,42× / 1,47× / 1,43×: a batida física carregava a maior parte da
   assimetria. A aceitação "o Libra perde ≥ 2×" da spec de 03-10 **só vale hoje por causa da dupla contagem**.
2. **STA amplifica a vida física.** O STA bruto é a vida física (ω_ref ÷ perda); depois a perda passiva ainda é dividida por STA.
   No catálogo de 46 beys a vida física vai de 24,7 a 45,5 s (razão 1,84); vida física × STA vai de 14,8 a 72,7 (razão **4,90**).
3. **Um status domina: DEF (e a massa).** Correlação entre cada atributo e a taxa de vitória de hoje (tabela
   `docs/medidas/confrontos-2026-10-04.md`, preset arcade, 46 beys): DEF 0,62; massa 0,57; ATK 0,43; vida física 0,19; STA 0,11.
   DEF mediana 1,20 contra ATK mediana 0,94: só 34% dos pares ordenados têm ATK > DEF, então ρ médio é 0,93 e o dano vem do
   bey pesado. Blitz Striker (ATK 1,25, DEF 1,18) e Twisted Tempo (DEF 1,60, STA 1,47) lideram; Flame Libra (ATK 0,60, DEF 0,64)
   e Dark Wolf (0,68, 0,66) ficam no fundo: o par ATK/DEF baixo fica no fundo.
4. **Os status não se compensam.** Correlação entre atributos no catálogo: DEF × STA 0,11; ATK × DEF −0,10; ATK × STA −0,49.
   Por tipo (média): ataque 1,20/0,94/0,98 (62% de vitórias hoje), defesa 0,81/1,37/0,98 (56%), equilíbrio 0,93/1,15/1,15 (59%),
   stamina 0,72/1,03/1,36 (45%). O tipo stamina é o único abaixo de 50%: STA 1,36 não paga a DEF e o ATK baixos.
5. **A ponta entra duas vezes se o SPD vier dela.** A "agressão" do ATK é μ × raio de contato: é justamente o que define a
   mobilidade da ponta. Qualquer solução com SPD pela ponta tira esse termo do ATK, ou conta a ponta duas vezes.
6. **Direção do triângulo.** O brief escreve ataque > resistência > stamina > ataque; a spec `2026-10-04-gameplay-v2-design.md`
   (§1) escreve ataque > stamina > defesa > ataque (o clássico de Metal Fight). Tomei "resistência" = defesa e **não assumi o
   sentido**: as tabelas abaixo trazem a matriz tipo × tipo medida, e o documento diz que ciclo cada modelo produz.

### O SPD pela ponta (medido)

Medi 46 beys sozinhos no BB-10 (arcade de hoje, velocidade horizontal média de 1 a 6 s, 2 sementes; script na seção 6).
Por formato: afiada 0,04–0,11 m/s (média 0,06, n = 10); bola 0,07–0,80 (0,42, n = 19); borracha 0,48–0,89 (0,73, n = 5);
plana 0,45–1,19 (0,90, n = 12). O que explica quase tudo é o **braço de contato** e = raio do apoio (plana, borracha) ou
raio·sen 10° (bola, afiada; 10° é a inclinação do lançamento): correlação e × velocidade = **0,95** (46 beys). Com um fator de
atrito μ junto cai para 0,92: o μ não ajuda. A bola só anda com raio ≥ 8 mm (as Rock de bola de 4–6,5 mm ficam em 0,07–0,13
m/s, como a afiada). SPD = 0,6 + (e/2,9 mm), preso em [0,6; 1,6]: 0,64 (Hades Kerbecs) a 1,60 (Mercury Anubis).

Por que não via `ponta.tracao`: o comentário de `data/arcade.ts` já mediu que mais tração não acelera (o atrito de Contensou
é um freio proporcional à velocidade) e custa giro. O SPD age por uma "marcha" separada (seção 3, `marchar`), sem tocar no atrito.

## 3. As 4 soluções

Peças comuns às quatro: SPD pela ponta (a marcha abaixo); ATK/DEF contados **uma** vez por batida; STA contado uma vez.
A marcha (`src/sim/arcade-status.ts`, `marchar`), na horizontal, antes dos contatos: v̇ = λ·(SPD − 1)·v, λ = 0,5 1/s; freia sem
passar de zero (SPD < 1); acelera até V_TETO = 1,5 m/s sem tirar o que o bey já tem acima disso (SPD > 1). Só + − × ÷ e sqrt.
Quem está parado fica parado: o SPD escala o movimento que a física já deu, não inventa movimento. Com SPD 1,6 a velocidade
sobe 30% por segundo; com 0,6 cai 20% por segundo.

### Solução 1: conserto mínimo, razão única (protótipo, `arcade.status.modelo = 1`)

**(a) O que cada status faz.**

| status | efeito | fórmula (unidades) | no laço da física |
|---|---|---|---|
| ATK_j | dano de giro em i | Δω_i = escalaDano·jn·rampa·ρ_i, ρ_i = ATK_j/DEF_i (rad/s) | sim: depois do solver, `aplicarDano`, `L ← L·(1 − Δω/\|ω\|)` |
| ATK_j | recuo de i | Δv_i,h ← Δv_i,h · clamp(√ρ_i; 0,6; 1,6) (m/s) | sim: `aplicarCoice` (o Δv horizontal do passo, depois do solver; o teto de 45 N fica) |
| DEF_i | o mesmo, no denominador | idem | idem |
| STA_i | dura mais | só o ajuste do dono: perda passiva × (STA medida ÷ STA efetiva); sem ajuste, 1. A STA medida **já é** a vida física | `perdaPassiva` (pas) no ar e na ponta |
| SPD_i | anda mais | marcha acima | `marchar`, antes dos contatos |
| (batida física) | giroPancada 0,6 vira constante | sem ATK/DEF | `ganchosDeGiro` |

**(b) De onde sai cada número.** ATK, DEF, STA: as fórmulas de hoje, sem mudança (peças: ponta μ·raio, dentes da roda, massa, borracha,
forma, vida física). SPD: braço de contato da ponta (raio da plana/borracha; raio·sen 10° em bola/afiada), reta de 0 a 2,9 mm em 0,6–1,6.
A ponta fica nos dois (ATK e SPD): é a sobreposição que o modelo 2 desfaz.

**(c) Golpes e triângulo.** Investida e Bloqueio multiplicam ATK/DEF (`gi.ataque`, `gj.defesa`) dentro da mesma ρ: contam uma vez
(hoje contavam no dano e na batida). Os `coice` do Bloqueio/Desvio multiplicam o recuo do status. O triângulo vem da razão e do
desgaste: ataque ganha da defesa pelo ATK alto contra DEF baixa; stamina morre se apanhar (DEF baixa) e vence o ataque por tempo
(o ataque gasta a ponta). Nada garante o ciclo: a matriz medida abaixo diz o que saiu.

**(d) Sensação.** A batida pesa menos de início (o Libra perde 1,4× o do Pegasus, não 2,4×); o recuo do bey fraco aumenta até 60%
e o do forte diminui até 40%, então os leves voam mais para a borda. Beys rápidos (plana: SPD 1,3–1,6) cruzam a arena mais; as
Rock de bola pequena e as afiadas ficam presas ao centro (como já ficam).

**(e) Riscos.** Dupla contagem: removida na batida, mas ATK × SPD ainda compartilham a ponta. Dominância: ρ ilimitada (2,67 no
extremo): DEF alta continua sendo o atributo que mais acompanha as vitórias hoje (correlação 0,62, seção 2); o controle DEF = 1 (seção 5) mostra que ela sozinha não explica o domínio. Replay/hash: um replay gravado em JSON com o modelo roda com os mesmos hashes (teste); `statusModelo` entra no hash com
marcador −9 só quando ≠ 0; replays antigos intactos (modelo 0 = bit a bit, testado). Aceitação da spec (Libra ≥ 2×): cai para
1,4×; para voltar a 2× é preciso escalaDano ≈ 2000 (4×), o que encurta a rodada (a spec já viu 800 dar rodada de 6–7 s).

### Solução 2: parcela do impulso e vida normalizada (protótipo, `arcade.status.modelo = 2`)

**(a)**

| status | efeito | fórmula | no laço |
|---|---|---|---|
| ATK_j, DEF_i | dano | Δω_i = escalaDano·jn·rampa·ρ_i, **ρ_i = 2·ATK_j/(ATK_j + DEF_i)** ∈ (0, 2) | `aplicarDano` |
| ATK_j, DEF_i | recuo | Δv_i,h ← Δv_i,h · clamp(ρ_i; 0,5; 1,8) | `aplicarCoice` |
| STA_i | dura exatamente STA × a vida mediana | pas_i = (vida_i/33,07 s)/STA_i no lugar de 1/STA: vida passiva ∝ STA | `perdaPassiva` |
| SPD_i | anda mais | marcha | `marchar` |

ρ é uma parcela: bey igual = 1; 1,6 contra 0,6 dá 1,45 (e o inverso 0,55). A assimetria máxima entre os dois lados cai de
2,67/0,375 = 7,1× (razão) para 1,45/0,55 = 2,7×: **o domínio é limitado por construção**, sem calibração.

**(b)** ATK **sem o termo da ponta** (que passou ao SPD): só os dentes da roda (irregularidade 0,010→0,6; 0,078→1,6, o mínimo e o
percentil 90 do catálogo) + o empurrão do tipo. DEF e STA como hoje. STA vira a vida na unidade da vida mediana (33,07 s), então
o dono lê "STA 1,3 = 30% mais giro" e o ajuste dele age direto. SPD como na solução 1.

**(c)** Mesmos golpes na mesma ρ (a ρ satura: Investida e Bloqueio têm retorno decrescente quando já há vantagem). Triângulo: o
ataque agora é só dentes de roda, então vira mais um "tipo de peça" que um tipo de ponta; a ponta (SPD) decide quem chega
primeiro, o que é o que a spec v2 pede ("o triângulo nasce de distância, direção e tempo, não de multiplicadores").

**(d)** Batidas mais parelhas (o fraco em ATK/DEF ainda apanha mais, mas nunca 7×). Medido: duelos 8% mais longos (15,0 → 16,2 s) e +8 pontos de ring-out; os 100–0 ficam iguais dentro do ruído. O jogador de
stamina sente a STA diretamente: a vida passiva vai de 0,6× a 1,6× a mediana (razão 2,7 entre extremos; hoje 4,9).

**(e)** Dupla contagem: removida (ponta só no SPD, STA uma vez, ATK/DEF uma vez). Dominância: limitada em ρ, mas a STA agora
estica a vida de 1,84× (física) para 2,67× (STA 0,6–1,6): é intencional (o dono quer ver STA), mas exige conferir o teto de
tempo. Risco novo: o ATK novo (dentes) tem mediana baixa (0,025 → ATK 0,82), logo ρ < 1 para a maioria e o dano total pode cair: a
escalaDano pode precisar subir (não medido; a duração média só subiu 8%). Aceitação (Libra ≥ 2×) **não é atingível**: o teto analítico do modelo 2 é ~1,6× (medido: 1,26–1,32× com escalaDano 2000). A spec precisa trocar a aceitação por "o Libra perde mais" ou aceitar a razão 7× do modelo 1.
Hash: igual ao modelo 1 (−9, spd e pas por corpo).

### Solução 3: base pelo tipo oficial e vantagem explícita (não prototipada)

**(a)** Liga o toggle que já existe, `arcade.atributos.formulaTipo` (base do tipo + 0,20·tanh das peças, preso em 0,7–1,5): ataque
1,30/0,95/0,90, defesa 0,90/1,30/0,95, stamina 0,95/0,90/1,30, equilíbrio 1,05 (soma 3,15 em todos os tipos: **orçamento
constante** entre ATK, DEF e STA, sem bey bom em tudo). Dano e recuo como na solução 1, com ρ_i = ATK_j/DEF_i · V(tipo_j, tipo_i), V =
1,15 se o tipo de j vence o de i, 0,87 se perde, 1 no resto (o triângulo explícito). STA como na solução 2. SPD pela ponta.
**(b)** Base: o tipo (Beywiki, `data/beys/`); variação: os brutos das peças (âncoras congeladas do catálogo). SPD: ponta.
**(c)** Só com as bases (V = 1), ρ = ATK_j/DEF_i dá: ataque→defesa 1,00; ataque→stamina 1,44; defesa→ataque 0,95; defesa→stamina 1,00;
stamina→ataque 1,00; stamina→defesa 0,73. Ou seja, as bases já dão **ataque > stamina** pelo dano, e a STA 1,30 do stamina contra
0,90–0,95 dos outros dá o desgaste (vida 1,4× maior) que o faz vencer a defesa: sai o ciclo ataque > stamina > defesa, e o fecho
**defesa > ataque** (0,95 × 1,00) é neutro: é aí que V (ou o recuo do Bloqueio) entra. É o ciclo da spec v2, não o do brief.
Com V o triângulo vira regra explícita.
**(d)** Previsível e legível ("ataque ganha de stamina"), pouco emergente: dois beys do mesmo tipo se parecem demais.
**(e)** Contraria a spec v2 (§6: "o triângulo tem que nascer de distância, direção e tempo, não de multiplicadores") e o princípio do
repositório de a peça decidir; o tipo oficial passa de empurrão (0,2) a base (±0,2 só das peças). Dupla contagem: só se V e ρ
somarem efeitos (V é um terceiro fator por batida). Hash: tipo vira dado do corpo (+1 número por corpo). Fica como alternativa se
o dono preferir legibilidade a emergência; **não prototipei** porque a base do tipo é o toggle que ele já tem.

### Solução 4: status como massa e inércia efetivas (não prototipada)

**(a)** Os status deixam de ser camada de dano e viram escalas da física do contato: DEF = massa efetiva no contato (m_ef,i = m_i·DEF_i
entra no impulso do par: Δv_i = jn/m_ef,i, então o recuo cai com DEF e o Δv do outro sobe, sem fórmula de recuo); ATK = a
velocidade relativa efetiva da roda no contato (v_rel·ATK_j); a perda de giro da batida deixa de ter extra: sai do atrito do contato
já com essas massas; STA = I₃ e o arrasto (a vida física, sem fator); SPD = ponta (como acima). **No laço da física:** muda o
solver (`impulsos.ts`, `contato-beys.ts`): é o único dos quatro que altera a matriz de massa do contato.
**(b)** Tudo das peças: massa e I₃ já são das peças; ATK/DEF seriam multiplicadores sobre eles (limitados a 0,6–1,6), SPD pela ponta.
**(c)** Golpes viram multiplicadores de massa efetiva por prazo (Bloqueio: ×1,6 de m_ef); o triângulo vem de inércia, velocidade e tempo,
o mais próximo da spec v2. **(d)** A batida muda de verdade, com o corpo reagindo (recuo proporcional, giro conservado): a mais
fiel à física e a mais difícil de ler como "status".
**(e)** Alto: mexe no solver, nos portões analíticos (`tests/sim`: contato, colisão, que **não podem afrouxar**, regra 3 de
`docs/agentes/LEIA-ME.md`) e em todos os hashes do Arcade; a massa efetiva quebra a conservação de momento do par (o que o Arcade já
faz com `coice`, mas aqui dentro do solver). Não prototipei: fora do que cabe em "função nova atrás de toggle com os replays
intactos" sem tocar `src/sim/impulsos.ts`.

### Comparação

| critério | 1 razão única | 2 parcela + vida normalizada | 3 tipo + vantagem | 4 massa efetiva |
|---|---|---|---|---|
| ATK/DEF contados uma vez | sim | sim | sim | sim (pelo solver) |
| STA contado uma vez | sim (só o ajuste) | sim (vida = STA × mediana) | sim | sim |
| dominância limitada | não (ρ até 2,67) | **sim** (ρ < 2 por construção) | sim (orçamento 3,15) | não |
| aceitação "Libra ≥ 2×" | só com escalaDano ≈ 4× | não (teto ~1,6×) | depende de V | depende |
| toca o solver | não | não | não | **sim** |
| prototipada e medida | sim | sim | não | não |
| risco de hash | baixo (−9) | baixo (−9) | médio (tipo no corpo) | alto |

## 4. O protótipo (atrás de `arcade.status.modelo`, 0 = hoje)

| arquivo | o que mudou |
|---|---|
| `src/sim/arcade-status.ts` (novo) | ρ do dano (`razaoDano`), recuo (`coiceStatus`), marcha do SPD (`marchar`) |
| `src/sim/arcade.ts` | `statusModelo?`, `AtributosCorpo` (+ `spd?`, `pas?`), `perdaPassiva` usa `pas`, hash com marcador −9 |
| `src/sim/arcade-jogo.ts` | `aplicarDano`: ρ e recuo do modelo; `atrair` chama `marchar` (nenhuma linha nova em `mundo.ts`, que está em 198/200) |
| `src/sim/arcade-contatos.ts` | a batida física sem ATK/DEF com o modelo; guarda o v de cada corpo antes do solver (o recuo) |
| `src/content/atributos-status.ts` (novo) | SPD pela ponta, ATK sem a ponta (modelo 2), `pas` dos dois modelos |
| `src/content/atributos-rodada.ts`, `compilar-arcade.ts`, `arcade.ts`, `parametros.ts`, `data/arcade.ts`, `data/tuning/arcade.ts` | o toggle (grupo `status.modelo`), `docs/parametros.md` regerado |
| `src/tools/diag/arcade-status/` (novo) | `medir.ts`, `trabalhador.ts`, `duelo.ts`, `subconjunto.ts`, `comparar.ts`, `velocidade-solo.ts` |
| `tests/sim/arcade-status.test.ts` (novo) | 12 testes: neutro bit a bit, ρ e recuo, SPD pela ponta, marcha, `pas`, hash determinístico, replay gravado em JSON com o modelo 2 e rodado de novo com os mesmos hashes |

Desligado, nada muda: `statusModelo` não entra no objeto das regras com o toggle em 0, a conta de `perdaPassiva`, `aplicarDano` e
`ganchosDeGiro` é a de antes (mesma expressão, bit a bit) e os replays gravados passam sem regerar. O Realista desliga o grupo `status`
(`data/presets-arcade.ts`, `sem`). Portão: `tsc` limpo; `vitest` com 1 falha, `tests/tools/electron.test.ts` (compara um caminho `D:/` do Windows
com o `join` do Linux, `/home/…/D:/…`; não toca em nada do Arcade); a vazão (10555 ticks/s de CPU) passou. Os
demais, incluindo os replays e as fronteiras, passam. Constantes do protótipo no código, a mover para `data/` se o dono escolher um modelo:
λ = 0,5 1/s, V_TETO = 1,5 m/s, recuo preso em [0,6; 1,6] (modelo 1) e [0,5; 1,8] (modelo 2), reta do SPD 0–2,9 mm, âncoras do ATK do modelo 2.

## 5. A medida

**O que foi medido.** Subconjunto de 46 pares (sem espelhos), preset Arcade, BB-10, lados alternados, sementes s·7919 como no
confrontos: os 6 pares entre as 4 referências (Storm Pegasus, Rock Leone, Flame Libra, Dark Wolf; um por tipo) + 10 beys × as 4
referências (Blitz Striker, Grand Cetus, Twisted Tempo, Phantom Orion, Death Quetzalcoatl, Lightning L-Drago, Mercury Anubis,
Hades Kerbecs, Diablo Nemesis, Kreis Cygnus: pontas afiada, bola, plana e borracha; as duas pontas da tabela de confrontos). Três
configurações no mesmo código (`c93b653` + uma ferramenta; as linhas `*` do carimbo são só `comparar.ts` ainda sem commit, sem
tocar o sim), 6 sementes cada, e os mesmos duelos nas três.

| config | pares × sementes = duelos | pares 100–0 | desvio-padrão das taxas | pior–melhor bey | desvio médio tipo × tipo | sem vencedor (empate+teto) | duração média | pares < 4 s | ring-out / sleep-out / teto |
|---|---|---|---|---|---|---|---|---|---|
| hoje (modelo 0) | 46 × 6 = 276 | 25 (54%) | 31% | 8%–100% | 13% | 3% | 15.0 s | 5 | 21% / 76% / 3% |
| modelo 1 | 46 × 6 = 276 | 22 (48%) | 29% | 13%–100% | 11% | 5% | 15.1 s | 5 | 28% / 67% / 5% |
| modelo 2 | 46 × 6 = 276 | 22 (48%) | 31% | 17%–96% | 7% | 5% | 16.2 s | 6 | 29% / 66% / 5% |

CPU somada por configuração: hoje 15,4 min, m1 15,3 min, m2 15,4 min.

Matriz tipo × tipo, hoje (taxa da linha contra a coluna):

| tipo \ contra | ataque | defesa | stamina | equilibrio |
|---|---|---|---|---|
| ataque | – | 68% | 74% | 64% |
| defesa | 32% | – | 64% | 46% |
| stamina | 26% | 36% | – | 55% |
| equilibrio | 36% | 54% | 45% | – |

Matriz tipo × tipo, m1 (taxa da linha contra a coluna):

| tipo \ contra | ataque | defesa | stamina | equilibrio |
|---|---|---|---|---|
| ataque | – | 62% | 69% | 68% |
| defesa | 38% | – | 58% | 60% |
| stamina | 31% | 42% | – | 50% |
| equilibrio | 32% | 40% | 50% | – |

Matriz tipo × tipo, m2 (taxa da linha contra a coluna):

| tipo \ contra | ataque | defesa | stamina | equilibrio |
|---|---|---|---|---|
| ataque | – | 54% | 60% | 63% |
| defesa | 46% | – | 56% | 53% |
| stamina | 40% | 44% | – | 57% |
| equilibrio | 38% | 47% | 43% | – |

Leitura (a diferença entre 54%, 48% e 48% de pares 100–0, 25 contra 22 de 46, está dentro do ruído: o desvio-padrão de uma contagem
assim é ~3,4 pares):

- **Os 100–0 quase não mexem** (25 → 22 de 46) nem o espalhamento (desvio das taxas 31% → 29% / 31%): **os dois protótipos não
  consertam o desbalanceamento**. Topo e fundo continuam os mesmos (Blitz Striker 92–100%; Grand Cetus, Flame Libra e Dark Wolf 8–18%).
- **O modelo 2 aproxima os tipos, com ressalva de ruído**: o desvio médio da matriz tipo × tipo cai de 13% para 7% (modelo 1: 11%). Ataque
  × stamina de 74% para 60%; stamina × ataque de 26% para 40%. Cada célula da matriz tem só 30–42 duelos (desvio-padrão de ~8 pontos
  percentuais a 50%), e a média de |célula − 50%| tem um piso de ~6–7% mesmo se os tipos fossem perfeitamente iguais (mais, porque as
  sementes de um mesmo par se correlacionam): o 7% do modelo 2 está nesse piso, o 13% de hoje está acima dele, e o modelo 1 (11%) não se
  separa claramente de nenhum. O modelo 2 muda três regras de uma vez (ρ limitada, ATK sem ponta, STA normalizada): **a causa não está
  isolada**. O ataque ainda é o melhor tipo em todos os confrontos, em nenhum modelo sai o ciclo.
- **Mais ring-out, mesma duração**: ring-out de 21% para 28–29% (o recuo do bey leve; os 100–0 que acabam por ring-out sobem de 21%
  para 33–36%; os vencedores dos 100–0 se espalham: ataque 11 de 25 → 7 de 22 e 5 de 22); duração média 15,0 s → 15,1 s (modelo 1) e 16,2 s (modelo 2); duelos < 4 s: 5, 5 e 6.
- **O SPD reanima a ponta plana veloz**: Mercury Anubis (SPD 1,60) de 31% para 38% (modelo 1) e 40% (modelo 2); Lightning L-Drago
  65% → 60% → 75%. Não isolei o efeito da marcha do da ρ (seria uma 4ª configuração com λ = 0).
- **O modelo 2 favorece o stamina parado** (Hades Kerbecs, afiada, STA 1,6: 63% → 96%): com a vida = STA × mediana ele vive 53 s e o SPD 0,64
  o deixa no centro. É o risco "stamina dominante" do triângulo (se o ataque não consegue forçar o combate).

**Controle: e se a DEF não diferenciasse ninguém?** Com o ajuste do dono, DEF = 1 em todos os beys, 4 sementes (`--neutro def1`):

| config | pares × sementes = duelos | pares 100–0 | desvio-padrão das taxas | pior–melhor bey | desvio médio tipo × tipo | sem vencedor (empate+teto) | duração média | pares < 4 s | ring-out / sleep-out / teto |
|---|---|---|---|---|---|---|---|---|---|
| hoje (4 sem.) | 46 × 4 = 184 | 28 (61%) | 32% | 13%–100% | 12% | 4% | 15.1 s | 7 | 24% / 72% / 4% |
| hoje, DEF=1 (4 sem.) | 46 × 4 = 184 | 24 (52%) | 27% | 13%–100% | 16% | 5% | 17.1 s | 4 | 20% / 74% / 5% |
| m2 (4 sem.) | 46 × 4 = 184 | 24 (52%) | 30% | 13%–94% | 6% | 6% | 16.6 s | 4 | 33% / 61% / 6% |
| m2, DEF=1 (4 sem.) | 46 × 4 = 184 | 24 (52%) | 31% | 6%–100% | 7% | 8% | 17.0 s | 5 | 21% / 71% / 8% |

Neutralizar a DEF **não** desfaz o domínio (modelo 0: 100–0 61% → 52%, desvio-padrão das taxas 32% → 27%; modelo 2: 100–0 52% → 52%,
desvio 30% → 31%; Blitz Striker, Phantom Orion e Hades Kerbecs ficam em 94–100%; Grand Cetus em 6–13%). Ou seja, a DEF explica parte do
espalhamento em hoje (5 pontos), não o domínio. Ficam sem neutralizar ATK, STA e a física (massa, ponta, contorno): o controle que
separa "status" de "física" é ATK = DEF = STA = 1 (≈ 11 min de CPU). Não o rodei; é o 1º passo da trilha de balanceamento. Dizer que a
física é a origem do resto é, por ora, **hipótese**.

**Custo.** CPU somada: 6 sementes × 3 configurações = 46 min; o controle DEF=1 (modelo 0 e 2, 4 sementes) = 24 min; velocidade solo
46 beys = 1 min: **~71 min de CPU** (~18 min de relógio com 4 núcleos), acima das ~20–30 min do brief. O exemplo do próprio brief (todos × 6
de referência, 4–6 sementes) custa ~50 min por configuração no confrontos (`docs/medidas/confrontos-2026-10-04.md`: 2828 s com 4 filhos para
2 presets), então reduzi o escopo a 46 pares e fiquei com 6 sementes só para reduzir o ruído.

## 6. Recomendação

**Solução 2 (parcela do impulso + vida normalizada + ATK sem a ponta + SPD pela ponta), atrás do toggle, para o dono testar.** Motivos:

1. É a única que **limita o domínio por construção** (ρ < 2; a assimetria máxima entre os lados cai de 7,1× para 2,7×), sem calibrar nada.
2. Desfaz as três contagens duplas do brief de uma vez: ATK/DEF (batida física), STA (vida = STA × a mediana: a unidade que o dono lê) e a
   ponta (que sai do ATK e vira o SPD, com correlação 0,95 com a velocidade medida).
3. É a mais barata de tirar do papel: nada no solver, nada em `mundo.ts`, replays antigos intactos (e um replay gravado com o modelo roda com
   os mesmos hashes, testado); a 3 mexe em tipo-no-corpo e a 4 no solver.
4. A medida é **coerente, mas ruidosa**: o desvio dos tipos de 13% para 7% e a duração parecida (16 s). Não dá para creditar isso à ρ
   limitada: o modelo 2 mexe em ρ, no ATK e na STA ao mesmo tempo, e o 7% está no piso do ruído da matriz (§5). Escolhi pelo desenho (1 a 3),
   não pela medida.

Três ressalvas que o dono precisa decidir (não resolvi, não mudei o padrão):

- **A aceitação "o Libra perde ≥ 2× o do Pegasus" da spec de 03-10 não é compatível** com ρ limitada (modelo 2: 1,05–1,14×; teto analítico
  ~1,6×). Ou a aceitação vira "o Libra perde mais", ou se fica com a solução 1 e escalaDano ≈ 2000 (4×, rodadas curtas). Hoje ela só vale
  pela dupla contagem (2,2–2,5×).
- **Nenhum dos dois protótipos resolve os 100–0** (as soluções 3 e 4 não foram medidas), e o controle DEF = 1 também não os tirou.
  Hipótese a testar: o resto vem da física (massa, ponta, contorno) ou de ATK e STA. Os status certos tornam o desbalanceamento legível
  (a barra mostra por que o Libra apanha); equilibrar o elenco é outra trilha.
- **O triângulo não nasce dos status.** Em nenhum modelo apareceu um ciclo (ataque ≥ todos). A spec v2 já diz que o triângulo é de distância,
  direção e tempo: Investida, Bloqueio e Desvio e a CPU (`cpu-esperta`) são o lugar; o SPD é a peça nova que dá "distância" (quem chega
  primeiro). E o sentido do ciclo (brief: ataque > resistência > stamina > ataque; spec v2: ataque > stamina > defesa > ataque) precisa
  ser confirmado pelo dono antes de afinar qualquer número.

Próximos passos, em ordem: (1) o controle ATK = DEF = STA = 1 (11 min) para separar física de status; (2) uma configuração com λ = 0 para
isolar o SPD; (3) se o dono aprovar o modelo 2, mover as constantes do protótipo para `data/` e regerar os replays do Arcade no merge;
(4) o painel de ajuste ganhar o SPD (hoje o ajuste do dono só tem ATK/DEF/STA, `ajuste-atributos.ts`; o SPD vem só da ponta).

## 7. Como reproduzir

```
npm ci --ignore-scripts                          # Node ≥ 24 pede o package.json; o teste e as ferramentas rodaram no Node 22.22
node src/tools/diag/arcade-status/velocidade-solo.ts docs/medidas/arcade-status/velocidade-solo.json   # 46 beys sozinhos; 45 s
# a medida: um modelo por vez, 2 sementes por chamada (lados alternados), ~75–90 s cada com 4 filhos
for m in 0 1 2; do for p in 1 3 5; do node src/tools/diag/arcade-status/medir.ts --modelo $m --sementes 2 --primeira $p --saida docs/medidas/arcade-status/m$m$([ $p = 1 ] && echo a || ([ $p = 3 ] && echo b || echo c)); done; done
node src/tools/diag/arcade-status/medir.ts --modelo 2 --neutro def1 --sementes 2 --primeira 1 --saida docs/medidas/arcade-status/d2a   # o controle DEF = 1
D=docs/medidas/arcade-status
node src/tools/diag/arcade-status/comparar.ts hoje-6s=$D/m0a.json+$D/m0b.json+$D/m0c.json m1-6s=$D/m1a.json+$D/m1b.json+$D/m1c.json m2-6s=$D/m2a.json+$D/m2b.json+$D/m2c.json
npx vitest run tests/sim/arcade-status.test.ts   # o protótipo; npx tsc --noEmit -p .
```

Os JSONs da medida e as duas comparações em Markdown estão em `docs/medidas/arcade-status/`. Toggle: `arcade.status.modelo` em
`data/tuning/arcade.ts` (0, 1 ou 2); o padrão do jogo continua 0.

## 8. Ressalvas da revisão (Astra, 04-10-2026)

<!-- claude---(arcade-status) ressalvas pedidas pela revisão; os ajustes 1 a 5 estão no código -->

- **SPD injeta energia:** com SPD acima de 1, a marcha acelera o bey sem descontar giro. O `arcade.giro.conservar` não cobre isso, nem o coice.
- **O recuo é agregado:** ele escala o Δv horizontal do passo inteiro (chão, parede e todos os adversários). Com mais de 2 beys, o primeiro par decide o fator.
- **"STA = vida" é aproximado:** a vida foi estimada como ω/perda(ω) a 500 rad/s.
