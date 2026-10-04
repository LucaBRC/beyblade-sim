**O problema é de significado, não apenas de escala.** Hoje ATK mede principalmente a ponta, DEF mistura massa com classificações grosseiras, e STA transforma uma estimativa de perda física em outro multiplicador da mesma perda. O toggle por tipo melhora a aparência, mas preserva esses problemas.

Calculei uma proposta para os **46 beys**, sem editar arquivos. Ela passa nas cinco sanidades solicitadas. **Os resultados abaixo são atributos calculados, não taxas de vitória simuladas.**

**1. Diagnóstico**

| Termo | Problema encontrado | Código |
|---|---|---|
| **Agressão** | `μ × raio` compara grandezas diferentes: na plana, raio do apoio; na bola, raio de curvatura. WD com 8,625 mm produz 2,37, mas isso não significa maior capacidade de investir. | [atributos-arcade.ts:72](/D:/beyblade/sim/src/content/atributos-arcade.ts:72), [contrato do raio:27](/D:/beyblade/sim/src/sim/bey-spec.ts:27) |
| **Correção das redondas** | Multiplicar bola e afiada por 0,3 disfarça a incompatibilidade. WD passa de 2,37 para 0,71 no ATK bruto; ainda supera a contribuição de 0,28 da ponta inicial do Big Bang. | [atributos-arcade.ts:92](/D:/beyblade/sim/src/content/atributos-arcade.ts:92) |
| **Irregularidade** | Usa somente a faixa com maior raio e seu extremo radial. Não mede orientação das faces, largura dos dentes, recoil ou eficácia do contato. A faixa escolhida pertence ao contorno montado, não necessariamente só à roda metálica. | [atributos-arcade.ts:75](/D:/beyblade/sim/src/content/atributos-arcade.ts:75), [linha 80](/D:/beyblade/sim/src/content/atributos-arcade.ts:80) |
| **Borracha** | A fração considera altura e amostras angulares, sem ponderar exposição radial ou probabilidade de colisão. Borracha no track pode valer mesmo quando pouco participa das batidas. Além disso, borracha do contorno não equivale a amortecimento universal. | [atributos-arcade.ts:76](/D:/beyblade/sim/src/content/atributos-arcade.ts:76), [linha 93](/D:/beyblade/sim/src/content/atributos-arcade.ts:93) |
| **Forma da ponta na DEF** | Toda bola recebe `+0,2`; toda afiada recebe `−0,2`. Assim, a RS do Cetus recebe a penalidade de uma ponta afiada comum, apesar do atrito de borracha. CS, DS e SWD também perdem suas particularidades. | [atributos-arcade.ts:93](/D:/beyblade/sim/src/content/atributos-arcade.ts:93) |
| **Massa** | A DEF cresce linearmente com massa e ainda multiplica o bônus de borracha. Não distingue distribuição radial, altura do centro de massa ou estabilidade. A vantagem da massa já existe no solver. | [atributos-arcade.ts:85](/D:/beyblade/sim/src/content/atributos-arcade.ts:85), [linha 93](/D:/beyblade/sim/src/content/atributos-arcade.ts:93) |
| **“Vida”** | `ω/perda(ω)` é uma escala instantânea de desaceleração, **não o tempo integrado até parar**. A perda muda com o giro; F:D e F:S também trocam de ponta. A conta usa apenas a ponta inicial. | [atributos-arcade.ts:83](/D:/beyblade/sim/src/content/atributos-arcade.ts:83) |
| **Âncoras antigas** | ATK 0,1–2,3, DEF 0,75–1,6 e STA 25–45 são réguas distintas, não unidades comparáveis de eficácia. Depois ainda entra o bônus de tipo. Isso antecipa os tetos dos especialistas. | [tuning:41](/D:/beyblade/sim/data/tuning/arcade.ts:41), [normalização:107](/D:/beyblade/sim/src/content/atributos-arcade.ts:107) |
| **Âncoras por tipo** | Congelar mediana/escala é correto para novos beys não alterarem os antigos. Mas normalizar descritores ruins não os corrige. Há também um caso degenerado: IQR e MAD podem ambos ser zero, produzindo escala zero. | [atributos-ancoras.ts:17](/D:/beyblade/sim/src/content/atributos-ancoras.ts:17) |
| **Saturação** | O `clamp` apaga diferenças. Recalculando o catálogo, encontrei **14 atributos exatamente no piso ou teto**, entre 138 valores. | [atributos-arcade.ts:101](/D:/beyblade/sim/src/content/atributos-arcade.ts:101), [linha 110](/D:/beyblade/sim/src/content/atributos-arcade.ts:110) |
| **Tipo oficial** | Na alternativa, a base do tipo domina e as peças variam apenas ±0,2. Isso explica Cetus melhorar, mas também comprime diferenças dentro de cada classe. | [bases e amplitude](/D:/beyblade/sim/data/arcade.ts:141), [aplicação:104](/D:/beyblade/sim/src/content/atributos-arcade.ts:104) |

Dois casos deixam o defeito especialmente claro:

| Caso | Conta e consequência |
|---|---|
| **Grand Cetus** | DEF bruta = `37,2/40 − 0,2 = 0,73`. Isso fica abaixo da âncora inferior de 0,75. O bônus oficial de defesa apenas recupera o resultado para **0,78**. A aderência da RS não participa dessa defesa. |
| **Phantom Orion** | No B:D, `μ × raioGiro = 0,14025 mm`; no mecanismo interno, `μInterno × raioInterno = 0,24475 mm`. A conta escolhe o menor: **o rolamento não reduz o torque calculado**. Isso explica parte do Orion sem destaque em STA. [Dados do B:D](/D:/beyblade/sim/data/parts/tips/bd.ts:12). |

Outros sintomas: Sol Blaze empata com Kerbecs no teto de STA; Diablo chega simultaneamente ao teto de DEF e STA; Ray recebe o piso de DEF; Zurafa, Variares e Tempo perdem diferenças ao compartilhar DEF 1,60.

A fórmula atual também cria **realimentação de vantagens**:

| Canal | Aplicação |
|---|---|
| Dano extra | Multiplica por `ATK/DEF`. [arcade-jogo.ts:99](/D:/beyblade/sim/src/sim/arcade-jogo.ts:99) |
| Perda física da batida | Aplica novamente `ATK/DEF`, dentro da fração de perda preservada. São dois canais dependentes dos mesmos atributos; não é literalmente elevar toda a batida ao quadrado. [arcade-contatos.ts:54](/D:/beyblade/sim/src/sim/arcade-contatos.ts:54) |
| Perda passiva | Divide por STA, embora STA já venha da perda física. Também não é uma relação quadrática exata, por causa das âncoras e do clamp. [arcade.ts:133](/D:/beyblade/sim/src/sim/arcade.ts:133) |

**2. Fórmula proposta: seis descritores das peças**

Proponho **um índice de design**, com pesos explícitos e revisáveis. Não apresentaria esses números como “atributos medidos fisicamente”.

Os seis descritores são:

| Símbolo | Descritor | Definição |
|---|---|---|
| `J` | Reserva rotacional | `4 × (I3 − 12·10⁻⁶)/(I3 + 12·10⁻⁶)` |
| `H` | Centro de massa baixo | `4 × (0,019 − l)/(0,019 + l)` |
| `T` | Irregularidade distribuída | `(u − 0,03)/(u + 0,03)` |
| `A` | Aptidão ofensiva da ponta | Tabela abaixo |
| `D` | Apoio defensivo da ponta | Tabela abaixo |
| `E` | Eficiência da ponta | Tabela abaixo, com correções de atrito e mecanismo livre |

`I3` é a inércia axial montada, calculada das peças; `l`, a altura do centro de massa, em metros. **Não somo outro bônus de massa:** ela já participa da inércia.

Para `u`, considero as faixas do contorno com `raio máximo ≥ 0,9 × raio da roda`. Em cada faixa calculo `desvio-padrão dos raios / raio médio`; faço a média ponderada pela espessura das faixas. Isso reduz a dependência de um único ponto extremo. Continua sendo uma aproximação de geometria, não uma medida de smash.

Para a ponta, defino:

```text
r = raio da ponta em mm
e = r                         para flat/borracha
e = r × sen(10°)              para bola/afiada
g = μ² / (μ² + 0,5²)
```

| Forma cadastrada | `A` | `D` | Base de `E` |
|---|---:|---:|---:|
| Flat | `0,55 + 0,35r/(r+1)` | `0,35 + 0,9g/(r+1)` | 0,25 |
| Borracha | `0,45 + 0,5r/(r+1)` | `0,35 + 0,9g/(r+1)` | 0,05 |
| Bola | `0,10 + 0,15e/(e+1)` | 0,75 | 0,55 |
| Afiada | `0,05 + 0,20g` | `0,25 + 0,60g` | 0,75 |

A RS continua sendo afiada, mas seu atrito alto agora aumenta o apoio defensivo. Não preciso identificá-la pelo nome.

```text
q = μ × raioGiro_em_mm

E = baseE − 0,20 × q/(q + 0,05)
    + [se solta: 0,60/(1 + (μInterno/0,08)²); senão: 0]
```

O último termo é **uma valorização de design do mecanismo livre**, não uma nova equação de torque. Ele usa dados existentes e diferencia o mecanismo de baixo atrito do B:D dos eixos das Eternal. Também beneficia EWD; não existe exceção por nome de bey.

Para F:D/F:S, calculo `A/D/E` em cada estágio e pondero pela extensão do intervalo de giro entre **0 e 600 rad/s**, usando os limiares cadastrados. É uma convenção de avaliação, **não uma média temporal**. Os demais modos selecionáveis continuam sendo avaliados separadamente.

Os três resultados:

```text
zATK = 0,35J + 0,45T + 1,20(A − 0,40)
zDEF = 0,30J + 0,35H − 0,30T + 1,80(D − 0,50) − 0,30A
zSTA = 0,95J + 1,20(E − 0,50) − 0,70(A − 0,40)

atributo = 1,10 + 0,50 × z/√(1 + z²)
```

O tipo oficial soma **0,10 ao `z` correspondente**, antes da conversão; equilíbrio não recebe bônus. Isso altera o atributo em **no máximo 0,05**. As peças decidem a maior parte.

Todos os coeficientes acima são escolhas de design. A transformação mantém qualquer entrada finita **estritamente entre 0,6 e 1,6**, sem corte abrupto. Há compressão gradual dos extremos, mas não o empate artificial causado pelo clamp.

**3. Valores calculados**

Usei `carregarDadosNode()` e `compilarBey()`, com tuning carregado, modo padrão e sem ajustes individuais. Executei a fórmula em memória via Node. É o mesmo carregamento usado pelo [elenco.ts:13](/D:/beyblade/sim/src/tools/diag/arcade-regras/elenco.ts:13).

| Bey | ATK | DEF | STA |
|---|---:|---:|---:|
| Big Bang Pegasis F:D | 1,45 | 0,95 | 0,94 |
| Blitz Striker 100RSF | 1,44 | 1,19 | 0,89 |
| Galaxy Pegasus W105R2F | 1,39 | 0,91 | 0,70 |
| L-Drago Destroy F:S | 1,42 | 0,87 | 0,98 |
| Lightning L-Drago 100HF | 1,39 | 0,91 | 0,74 |
| Mercury Anubis 85XF | 1,31 | 0,91 | 0,72 |
| Meteo L-Drago LW105LF | 1,40 | 0,81 | 0,75 |
| Omega Dragonis 85XF | 1,42 | 0,95 | 0,83 |
| Ray Unicorno D125CS | 1,05 | 1,13 | 1,08 |
| Spiral Lyre ED145MF | 1,40 | 0,85 | 0,80 |
| Storm Aquario 100HF/S | 1,35 | 0,86 | 0,74 |
| Storm Capricorn M145Q | 1,36 | 0,85 | 0,75 |
| Storm Pegasus 105RF | 1,34 | 0,98 | 0,71 |
| Storm Pegasus 105RF v2 | 1,35 | 0,95 | 0,70 |
| Wing Pegasis 90WF | 1,43 | 1,08 | 1,06 |
| Fang Leone 130W2D | 1,05 | 1,36 | 1,28 |
| Grand Cetus WD145RS | 0,98 | 1,18 | 1,13 |
| Gravity Destroyer AD145WD | 1,06 | 1,28 | 1,11 |
| Kreis Cygnus 145WD | 1,04 | 1,33 | 1,27 |
| Proto Nemesis AD145D | 0,90 | 1,26 | 0,92 |
| Rock Aries ED145B | 0,92 | 1,33 | 1,07 |
| Rock Leone 145WB | 0,92 | 1,30 | 1,10 |
| Rock Scorpio T125JB | 0,92 | 1,35 | 1,03 |
| Rock Zurafa R145WB | 0,94 | 1,33 | 1,15 |
| Twisted Tempo 145WD | 0,92 | 1,43 | 1,34 |
| Variares D:D | 1,07 | 1,29 | 1,26 |
| Vulcan Horuseus 145D | 1,06 | 1,23 | 1,05 |
| Beat Lynx TH170WD | 1,18 | 1,19 | 1,26 |
| Dark Bull H145SD | 1,08 | 1,19 | 1,05 |
| Dark Wolf DF145FS | 0,90 | 0,95 | 1,18 |
| Death Quetzalcoatl 125RDF | 1,38 | 1,16 | 0,89 |
| Diablo Nemesis X:D | 1,42 | 1,07 | 1,22 |
| Earth Eagle 145WD | 1,04 | 1,19 | 1,02 |
| Evil Befall UW145EWD | 1,03 | 1,20 | 1,23 |
| Flame Byxis 230WD | 1,02 | 1,13 | 1,08 |
| Fusion Hades AD145SWD | 0,99 | 1,04 | 1,41 |
| Sol Blaze V145AS | 0,90 | 0,98 | 1,27 |
| Thermal Lacerta WA130HF | 1,37 | 0,87 | 0,78 |
| Burn Fireblaze 135MS | 0,92 | 0,99 | 1,31 |
| Duo Uranus 230WD | 0,97 | 1,29 | 1,34 |
| Flame Libra T125ES | 0,97 | 0,93 | 1,36 |
| Flame Sagittario C145S | 0,97 | 0,93 | 1,30 |
| Flash Sagittario 230WD | 1,17 | 1,22 | 1,41 |
| Hades Kerbecs BD145DS | 1,14 | 1,01 | 1,48 |
| Phantom Orion B:D | 1,12 | 1,32 | 1,49 |
| Scythe Kronos T125EDS | 1,04 | 1,05 | 1,48 |

| Sanidade | Resultado |
|---|---|
| Storm Pegasus > Rock Leone em ATK | **1,34 > 0,92** |
| Rock Leone > Storm Pegasus em DEF | **1,30 > 0,98** |
| Orion e Kerbecs no topo de STA | **1º Orion: 1,4860; 2º Kerbecs: 1,4823**. Kronos vem em 3º, 1,4773. |
| Cetus com DEF acima da média | **1,18 > 1,0995** |
| Nenhum com os três acima de 1,3 | **Zero dos 46** |

A faixa efetivamente calculada foi **0,6963–1,4860**, sem nenhum valor nos limites. A diferença entre os três líderes de STA é pequena; não sustentaria uma superioridade categórica do Orion com essa precisão.

Ainda há limitações de identidade:

| Caso | Limitação restante |
|---|---|
| Ray/CS | Continua pouco ofensivo porque o cadastro modela uma afiada; o comportamento do anel de borracha ao inclinar não está representado adequadamente. |
| Death/RDF | Continua mais ofensivo e menos resistente do que se poderia desejar. A ponta composta está resumida como borracha plana. |
| Meteo | STA baixa não representa sua capacidade de sobreviver por equalização de giro. Isso depende do adversário e deve aparecer na interação física. |
| Variares e demais multimodo | A tabela representa o modo padrão, não a melhor combinação de todos os modos. |

**Não corrigiria essas limitações com bônus secretos por bey.** Corrigiria a representação das peças quando ela não distingue os comportamentos desejados.

**4. Integração e riscos nos confrontos**

Eu adotaria a fórmula junto de uma aplicação próxima ao modelo 2, com estes cuidados:

| Decisão | Motivo |
|---|---|
| Usar `ρ = 2ATK/(ATK + DEF)` no dano extra | A razão tem efeito mais moderado que `ATK/DEF`. Já existe em [arcade-status.ts:23](/D:/beyblade/sim/src/sim/arcade-status.ts:23). |
| Manter `giroPancada` independente dos atributos | Remove a segunda aplicação na perda física da batida. |
| Preservar o ATK novo no caminho do modelo 2 | Hoje [atributos-status.ts:44](/D:/beyblade/sim/src/content/atributos-status.ts:44) **substitui o ATK calculado** por `atkSemPonta`. Apenas trocar a fórmula principal não basta. |
| Começar com SPD neutro | Esta proposta já considera aptidão de movimento no ATK. A marcha adicional por SPD reforçaria a mesma característica. |
| Normalizar a perda passiva para o alvo de STA | Não usar novamente `1/STA` sobre uma vida física já desigual. O `pas` do modelo 2 é um ponto de partida. |
| Validar duração por ensaio solo | `vida/(vidaRef × STA)` normaliza a aproximação instantânea; **não garante** duração real proporcional a STA, sobretudo com troca de ponta e inclinação. |
| Separar cálculo base de ajuste manual | Hoje o ajuste aceita **0,3–3,0**. A faixa garantida da proposta vale para o atributo base; ajustes podem ultrapassá-la. [ajuste-atributos.ts:40](/D:/beyblade/sim/src/content/ajuste-atributos.ts:40). |

**A dupla contagem com a física não desaparece completamente:** inércia, geometria e aderência continuam determinando tanto o comportamento físico quanto os descritores. Esta proposta reduz os exageros; não torna os status independentes do solver.

| Mudança esperada | Grau de confiança |
|---|---|
| Cetus deixa de receber simultaneamente DEF e STA muito baixas | Garantido nas barras; melhora competitiva ainda precisa ser medida |
| Zurafa, Variares e Tempo deixam de ser defensivamente idênticos | Garantido nas barras |
| Big Bang ganha identidade ofensiva | Garantido nas barras; sua eficácia depende da fase F:D e dos contatos |
| Orion/Kerbecs ganham destaque de resistência | Garantido nas barras; Orion já tinha 89% na amostra anterior, portanto pode ficar forte demais |
| Menos confrontos 100–0 | **Não demonstrado** |

O relatório de confrontos tem **seis sementes por par** e cobertura desigual de adversários: Blitz aparece com 36 duelos, Libra com 270. Portanto, os 94% e 8% são resultados daquele recorte, não estimativas equivalentes de força contra todo o elenco. Os 94 pares 100–0 também não demonstram vitória determinística. [Relatório original](/D:/beyblade/sim/docs/medidas/confrontos-2026-10-04.md:1).

Para decidir se a proposta melhora o jogo, compararia, nos mesmos pares e sementes: **modelo atual; atributos todos iguais a 1; apenas aplicação corrigida; aplicação corrigida com a fórmula nova**. Mediria vitórias, duração e ring-out/sleep-out. Isso separa uma tabela mais convincente de um balanceamento realmente melhor.
