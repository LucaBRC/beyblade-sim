<!-- claude---(leia-mes) -->
# sim

Física do bey: corpo rígido a 2 kHz (`DT = 1/2000` em `mundo.ts`). Rotação livre exata; contatos ponta × chão,
contorno × chão (e × parede, no laboratório) e bey × bey resolvidos juntos num laço único de impulsos
(`impulsos.ts`). Emite fatos (`lancou`, `parou`, `saiu`, `choque` e, se ligado, `contato`).

## Fronteira

- Importa só `src/core/`. Nunca `three`, `content`, `tools` nem `data/`.
- Só conhece os contratos: `bey-spec.ts` (o bey, com o contorno da roda), `materiais.ts` (atrito e restituição por par),
  `arena.ts` (fora do estádio e saídas), `arcade.ts` (regras de jogo; claude---(arcade-choque)), `comandos.ts` (o que entra e o que sai) e a interface `Chao` de `chao.ts`.
- Entrada só pela fila de comandos; saída só por fatos e pelo estado lido (`Mundo`). Quem pontua é o `src/game/`.
- O sim não tem dado próprio: todo número físico chega pronto (SI, sem faixa nem fonte) pelo `content`.

## Um tick (`passo` em `mundo.ts`)

1. Comandos do tick, na ordem da fila (`lancar`; `impulso`).
2. Gravidade em todos os corpos ativos.
3. `coletarContatos` (`contatos-passo.ts`): por corpo, a ponta, o contorno no chão e (lab) o contorno na parede;
   depois bey × bey, par a par.
4. Solver: `resolverContatos` (um ponto por par) ou `resolverManifold` (vários pontos, `warm-start.ts`), sobre `impulsos.ts`.
5. Fatos `choque` (1º tick de cada contato bey × bey) e, se ligado, `contato`.
6. Por corpo: arrasto do ar → posição → rotação livre (`fluxo-livre.ts`) → saiu da arena? → parou (sem giro ou tombou)? (`fim-corpo.ts`; claude---(pos-rodada))
7. Correção de posição (`corrigirPosicoes`) e `tick++`.

## Mapa dos arquivos

| Assunto | Arquivos |
|---|---|
| mundo, comandos, fatos | `mundo.ts`, `comandos-passo.ts`, `arcade-golpes.ts`, `fim-corpo.ts`, `lancar.ts`, `arcade.ts`, `arcade-contatos.ts`, `arcade-estabilidade.ts`, `arcade-jogo.ts`, `comandos.ts`, `comando-impulso.ts`, `fatos-contato.ts`, `corpo.ts`, `fluxo-livre.ts` |
| chão e estádio | `mesa.ts` (mesa em volta e pós-rodada; claude---(pos-rodada)), `chao.ts` (plano), `chao-grade.ts` (mapa de altura do BB-10), `chao-lab.ts` + `perfil-lab.ts` + `parede-lab.ts` (laboratório analítico), `arena.ts` |
| contatos | `contato-chao.ts` (ponta, contorno), `ponta-ativa.ts` (troca pelo giro), `contato-roda-chao.ts`, `contato-parede.ts`, `contato-beys.ts`, `contorno.ts`, `normal-contato.ts`, `tips/` |
| manifold (vários pontos) | `manifold.ts` (config e escolha), `manifold-beys.ts`, `manifold-roda.ts`, `warm-start.ts`, `bloco.ts` |
| solver | `impulsos.ts` (laço), `preparar.ts` (massas efetivas, alvo), `atrito-bloco.ts`, `contensou.ts`, `restituir.ts` |
| contato macio (desligado) | `macio.ts`, `macio-par.ts`, `restituir.ts` |
| trigonometria sem `Math` | `trig-poli.ts` (a do lab); a do projeto todo está em `src/core/trig/` |

## Os botões

Três lugares, do mais barato ao mais caro. Mexer em qualquer um muda o resultado: confira com os portões e, se foi de
propósito, rode `npm run replays:regerar` e commite junto.

**1. Dado (`data/`, compilado pelo `content`).** É o botão de jogo. Todo número calibrável, com unidade humana,
está em [`docs/parametros.md`](../../docs/parametros.md) (gerado por `npm run catalogo`). Chegam ao sim assim:

| O que chega | Vem de | Efeito |
|---|---|---|
| `BeySpec` (massa, I1, I3, `l`, contorno, `ponta`, `ar`, `restituicao`) | `data/beys/`, `data/parts/`, `data/fisica.ts` | o bey |
| `BeySpec` no modo escolhido (`sentido`, `ponta`, `escalaAtritoMetal`) <!-- claude---(sistema-4d) --> | `modos` em `data/beys/` (`compilarBey(id, dados, modo)`) | escolha antes do lançamento; o replay guarda o modo |
| `TabelaMateriais` (atrito, restituição, escoamento, `macio` por par) | `data/fisica.ts` | bey × bey e roda × chão |
| `Arena` (`raioFora`, `saidas`, `contato` por material) | `data/estadios/` | saída e contato do contorno com o estádio |
| `Chao` (grade ou laboratório) | `data/estadios/` | altura e normal |
| `omega` do `LaunchParams` | `data/arcade.ts` (lançador) | giro do lançamento |

**2. Opções do mundo (`OpcoesMundo`).** `contato` (parcial de `ConfigContato`, abaixo), `fatosContato`, `arcade` e `posRodada`.

<!-- claude---(pos-rodada) -->
`posRodada` (`{ mesa: Mesa }`, contrato em `arena.ts`, o que faz em `mesa.ts`): padrão ausente = a física de sempre (quem sai
congela, nada entra no passo nem no hash). Só a batalha liga, e só no BB-10 (o content compila a mesa de `data/fisica.ts` em
`compilar-mesa.ts`; a bancada, a calibração, a fidelidade e os replays rodam sem). Ligada:
- **Chão composto** (`chaoComMesa`): dentro de `raioEstadio` o chão do estádio, nos mesmos bits; fora, o tampo plano (y = `altura`,
  a base do estádio) no retângulo de 1,2 × 0,8 m centrado nele e, fora do retângulo, o chão da sala 0,75 m abaixo. Recusa chão
  com parede analítica (laboratório: a parede sumiria do `paredeDoChao`).
- **Madeira:** fora do estádio a ponta e o contorno usam o par madeira × material do bey (`naMadeira`, em `contatos-passo.ts`).
- **Quem sai:** o fato `saiu` sai uma vez, no mesmo tick de sem a opção, e o corpo continua ativo (voa, cai na mesa, quica, rola).
  O corpo já fora não emite mais nada (nem `parou`); apoiado, v e L caem a `AMORTECIMENTO_FORA` = 3/s (o modelo rígido não tem
  resistência ao rolamento: sem isso o bey deitado rola na borda por dezenas de segundos) e ele dorme (`ativo = false`) quando
  |v| < 2 cm/s e |ω| < 2 rad/s, ou no teto de 30 s depois da saída. O vencedor segue as regras de sempre (para por giro ou tombo).
- **Hash:** os números da mesa e cada corpo fora com o tick da saída (`numerosPosRodada`).
- Limite: a borda do tampo é um degrau no campo de altura; um bey caído logo abaixo dela veria o tampo como penetração.

<!-- claude---(arcade-choque) -->
`arcade` (parcial de `RegrasArcade`, `arcade.ts`): regras de jogo que o sim aplica. Padrão `SEM_ARCADE` = a física pura;
só a batalha liga (o content compila de `data/arcade.ts` em `compilar-arcade.ts`). A bancada, a calibração, a
fidelidade e os replays rodam sem. Com regras, os números entram no `hashMundo`.

| Campo de `RegrasArcade` | Padrão | O que faz |
|---|---|---|
| `forcaChoque` | `null` | N: o impulso normal do par bey × bey num passo fica ≤ F·dt (dividido igual pelos pontos, campo `tetoNormal` do contato, aplicado na passada normal). Atrito, Δv e ΔL saem do mesmo jn; o choque dura ~J/F e o ponto sai do flanco do dente |
| `soPrimeiroChoque` | ausente (`false`) | <!-- claude---(teto-primeiro-choque) --> toggle: o teto de `forcaChoque` vale só no 1º choque de cada par (até a chave sair de `emContato`; `EstadoArcade.choqueFeito`, `fecharPrimeiroChoque`); depois o empurrão segue a velocidade real. Hash: marcadores −6 (regra) e −7 (pares feitos) |
| `firmeza` | `null` | <!-- claude---(arcade-feel) --> 1/s: depois do passo, o L de cada bey ativo gira para a vertical (s·|L|·ŷ, s = sinal de L·ŷ) à taxa f·min(1, \|giro\|/300 rad/s), com \|L\| fixo (`arcade-estabilidade.ts`) |
| `tracaoPonta` | `null` | <!-- claude---(arcade-feel) --> multiplica o F̂ de Contensou do contato da ponta (campo `tracao` do contato, `tracionarPonta` em `arcade-contatos.ts`, lido no `preparar`): só o limite da translação; o atrito de giro (a·M̂) fica |
| `hp` | `null` | <!-- claude---(arcade-regras) --> divide a perda passiva (ar + ponta) de todos; com `corpos`, a de cada um é 1/(hp·STA) (`perdaPassiva`): a ponta no gancho de giro (`arcade-contatos.ts`), o ar no `spec.ar.c` (o content, `comArcade(spec, a, corpo)`) |
| `danoEscala`, `danoTeto`, `danoRampa` | `null` | rad/s por N·s, fração do giro de lançamento, s: no tick com jn > 0 no par bey × bey, cada lado perde Δω = escala·jn·ATK do outro/DEF próprio·smoothstep((t − 1º choque)/rampa), até o teto por sequência de choque, como custo de giro (L·(1 − Δω/\|giro\|)); `arcade-jogo.ts`. Estado (1º choque, giro de lançamento, dano da sequência) em `Mundo.estadoArcade`, no hash só com o dano ligado |
| `atracao` | `null` | N: força horizontal que puxa cada bey para o outro, com a gravidade; cai a zero abaixo de 5 cm entre centros; ignora quem saiu (`arcade-jogo.ts`) |
| `corpos` | `null` | ATK, DEF e STA por corpo (do content: `atributos-arcade.ts` + o ajuste do dono, `ajuste-atributos.ts`). Com eles, a fração da batida (`giroPancada`) fica por corpo: min(1, giroPancada·ATK do outro/DEF próprio) |

O replay com `arcade` (`src/tools/replay.ts`, `Replay.arcade`) leva tudo isso resolvido; ausente, a física pura (os replays de antes, mesmos hashes).


| Campo de `ConfigContato` | Padrão | O que faz |
|---|---|---|
| `manifold` | `true` | vários pontos por par (bey × bey e roda × estádio); `false` = o ponto mais fundo, como antes |
| `warmStart` | `false` | começa o passo do impulso do ponto casado no passo anterior; entra no `hashMundo` |
| `maxPontos` | 3 | pontos por par, no máximo |
| `separacaoAngular` / `separacaoAltura` | 0,2 rad / 2 mm | dois pontos mais perto que isso são o mesmo contato |
| `janelaProfundidade` | 0,5 mm | ponto especulativo mais fundo que isso abaixo do mais fundo não entra |
| `fatorWarmStart`, `raioCasamento` | 1, 1 mm | força do warm start e raio do casamento |
| `bloco` | `'sempre'` | solução em bloco da normal dos grupos de 2+ pontos: todo passo, ou só sem warm start casado (`'choque'`) |

**3. Constantes no código (mudança de física, não de dado).** Leia o comentário ao lado de cada uma antes de mexer.

| Constante | Arquivo | Valor |
|---|---|---|
| `DT`, `GRAVIDADE`, `GIRO_MINIMO`, `INCLINACAO_TOMBO` | `mundo.ts` | 1/2000 s, 9,81 m/s², 5 rad/s, 60° |
| `ITERACOES` (passadas do laço) | `impulsos.ts` | 4 |
| `BETA`, `FOLGA`, `LIMIAR_QUIQUE`, `CORRECAO_MAXIMA` | `preparar.ts` | 0,2, 0,02 mm, 5 cm/s, 1 m/s |
| `MARGEM`, `JANELA`, `AMOSTRAS` | `contato-beys.ts` | 3 mm, π/6, 17 |
| `DY_PERFIL`, `INCLINACAO_MAXIMA` | `contorno.ts` | 1,5 mm, 60° |
| `AMOSTRAS`, `REFINOS` | `contato-roda-chao.ts`, `manifold-roda.ts` | 32, 3 |
| `FOLGA_ESPECULATIVA` | `contato-parede.ts` | 0,2 mm |
| `ZETA_MACIO`, `TETO_MACIO` | `macio-par.ts` | 10, 3 m/s |
| `NORMAL_MINIMA` | `warm-start.ts` | cos 25° |

**Contato macio (mola em borracha × plástico e × metal).** Desligado: `data/fisica.ts` → `contatoMacio.ligado = false`
(decisão da rodada 3: com o especulativo rígido a borracha para antes de comprimir e a mola não muda o choque;
`docs/superpowers/plans/2026-10-02-f2b-ligar.md`). Ligado, o `content` põe `macio` (`DescricaoMacia`) nos pares; o sim faz a mola
uma vez por par (`macio-par.ts`) e a restituição vem depois das passadas (`restituir.ts`). Desligado, nenhum par tem `macio` e nada disso entra no passo.

## Contratos de entrada e saída

Comandos: `lancar` e `impulso` (o especial: `{ tick, tipo: 'impulso', corpo, impulso: Vec3 (N·s, no centro de massa),
custoGiro: 0–1 }` faz Δv = J/m e L ← L·(1 − custoGiro), no começo do tick, na ordem da fila; fora de [0, 1] ou
não finito, `enfileirar` recusa; corpo não lançado ou já parado: ignora). Código em `comando-impulso.ts`.
<!-- claude---(controles-manuais) -->
Comando `golpe` (os golpes manuais do modo Arcade: Investida, Bloqueio, Desvio; `arcade-golpes.ts`, quem pede é o `game`, `src/game/controles.ts`):
`{ tick, tipo: 'golpe', corpo, golpe, duracao (ticks), ataque, defesa, coice, atrito, giroPonta, devolve, perfeitoTicks, perfeitoMult, ateContato }`.
Abre uma **janela por corpo** (uma por vez; um golpe novo substitui) com multiplicadores que o comando já traz resolvidos (o replay não depende de
`data/controles.ts`). O empurrão (Δv) e o custo de giro do golpe vão num `impulso` do mesmo tick. `enfileirar` recusa golpe fora do modo Arcade
(sem `danoEscala`) e número ruim. Onde a janela age: `ataque` e `defesa` multiplicam o ATK e a DEF do corpo no dano extra do choque (`aplicarDano`) e
na perda física da batida (`ganchosDeGiro`); `atrito`, o limite do atrito de translação da ponta (`tracionarPonta`); `giroPonta`, a fração do giro
da ponta que fica; `coice`, o Δv horizontal que o choque deu ao corpo (depois do solver: o bey "planta"; o outro lado sente o choque inteiro); `devolve`,
o dano que o corpo absorveu (antes da defesa do golpe) volta ao agressor × a parcela em que ele vinha para cima do outro (velocidade de aproximação
antes do solver) × `perfeitoMult` nos `perfeitoTicks` do começo (o bloqueio perfeito). `ateContato` fecha a janela quando a 1ª sequência de choque do corpo
termina (a estocada da Investida). Estado vazio e fora do hash até o 1º golpe: os replays de antes não mudam. O despacho dos comandos do tick
mora em `comandos-passo.ts` (saiu do `mundo.ts`, no teto de 200 linhas).
Fato `contato` (`fatos-contato.ts`): opcional, `criarMundo({ fatosContato: { cada: N } })`, desligado por padrão. A cada N
ticks, um por contato com jn > 0: `a`, `b` (índice do corpo; −1 = estádio), `par` ('ponta-chao' | 'roda-chao' |
'bey-bey'), `ponto`, `tocado` (<!-- claude---(crista-normal) --> onde a superfície é tocada; na ponta plana, o fundo do disco,
enquanto `ponto` é o centro de pressão onde o impulso entra; nos outros pares, igual a `ponto`), `normal` (de b para a), `forca` (jn/dt, N), `deslizamento` (|v_t| no ponto depois de resolver, m/s),
`giroRelativo` ((ω_a − ω_b)·normal, rad/s), `materiais` (de a e de b; estádio = plástico; ponta de borracha = borracha,
as outras pontas = plástico, porque a spec não guarda o material da ponta). Só saída: sai de UM lugar do `mundo.ts`,
depois do solver, dos `ContatoImpulso` resolvidos e do jn acumulado; não toca o estado, então o hash é o mesmo ligado ou desligado.
Contato novo ou ponto novo no solver: dar o rótulo (par e materiais) no `rotulos[índice do contato]` (em `contatos-passo.ts`;
um fato por ponto ativo do manifold).

Observador do giro (`observador-giro.ts`, <!-- claude---(diag-fins) -->): opcional, `Mundo.observador`, nulo por padrão. O passo o chama em quatro pontos
(`pre`: contatos coletados, antes do solver; `contato`: um por ponto resolvido, com o giro bruto que o solver deu a cada corpo e o que a devolução
das regras de giro mudou; etapas `contatos`, `dano` e `fim`). Só lê: o estado, o resultado e o hash são os mesmos ligado ou desligado
(`tests/tools/diag-fins.test.ts`, em arcade e em física pura). A devolução roda ponto a ponto, na mesma ordem. Usado por `src/tools/diag/fins/`.

## Como estender

- **Ponta de forma nova:** `src/sim/tips/` (ver o LEIA-ME de lá). A forma entra no tipo `FormaPonta` (`bey-spec.ts`, contrato)
  e no enum de `esquemas.ts` do content; sem modelo em `tips/index.ts` o `tsc` acusa.
- **Contato novo:** um arquivo que devolve `ContatoImpulso` (ou uma lista), chamado em `contatos-passo.ts`, com rótulo para o fato `contato`.
  Se tiver vários pontos, dê um grupo com chave própria (para o warm start).
- **Estádio novo:** é dado. Grade: `data/estadios/<id>.ts` + mapa de altura gerado. Laboratório: `data/estadios/lab-<id>.ts`
  (paramétrico; o `content` compila para os parâmetros que `criarChaoLab` recebe). **Para aparecer em tela, o id ainda está fixo no código das ferramentas:**
  `'bb10'` em `visao/estadio-visao.ts:31,33`, `visao/batalha.ts:56`, `bancada/duelo.ts:37`, `bancada/solo.ts:31`; `'lab-padrao'` em `visao/estadio-visao.ts:35`,
  `visao/lab/main.ts:27`, `bancada/lab.ts:28,48`; os dois também em `node/regerar-replays.ts`. Estádio novo = parâmetro ou ramo novo nesses pontos (`ModoEstadio`). Chão novo que não seja nenhum dos dois: implemente `Chao` (`chao.ts`);
  ofereça `alturaENormal` (ver Chão, abaixo).
- **Comando novo:** variante em `comandos.ts` (contrato) + ramo em `passo` + validação em `enfileirar`.
- Todo teste novo de física que compare com fórmula fechada vai em `tests/sim/`; portão analítico que falhar: pare e reporte.

## Detalhes de modelo

<!-- claude---(sistema-4d) -->
**Troca de ponta pelo giro** (F:D; a cadeia do X:D no Ultimate Balance): `PontaSpec.troca = { abaixoDe, ponta }` (rad/s; `ponta` pode trocar de novo).
`pontaAtiva(c)` (`ponta-ativa.ts`) desce a cadeia enquanto |giro| < `abaixoDe` (no limiar exato fica a de cima). Sem estado: o mecanismo
centrífugo é reversível, então nada entra no `Corpo` nem no `hashMundo`. Quem lê a ponta usa a ativa: `contatoDaPonta` (`contato-chao.ts`) a acha
uma vez e a passa ao modelo de `tips/` (forma, raio, `raioGiro`, rigidez), ao atrito (o torque de giro é μ·N·raioGiro; a ponta solta saiu em 06-10-2026, claude---(tirar-ponta-solta)); `materialDaPonta`
(`fatos-contato.ts`) também. Sem `troca`, devolve `c.spec.ponta` antes de qualquer conta: os replays de hoje não mudam um bit.
Limites: massa, inércia e `l` são os do bey em toda ponta da cadeia (a F:D publicada fica 1,53 mm mais alta em SF que na borracha:
21,18 contra 19,65 mm, Beywiki); sem histerese, perto do limiar a ponta pode alternar de um tick para o outro.
**Frame livre** (Diablo no Ultimate Balance, pelo modo): `BeySpec.escalaAtritoMetal` escala o atrito do choque bey × bey nos ângulos de metal
desse bey (`frame-livre.ts`, chamado em `contato-beys.ts` e `manifold-beys.ts`). É uma aproximação sem estado: o frame que gira solto com a batida
não passa o tranco tangente ao corpo; a normal e a restituição não mudam. Sem o campo, o atrito do par passa sem conta.

<!-- claude---(contensou) -->
Na ponta, o atrito de deslizar e o de girar são acoplados (Contensou, `contensou.ts`): girando muito mais rápido do que desliza, a ponta quase não freia a translação.
<!-- claude---(f2b-ligar) -->
Atrito de Coulomb em bloco (`atrito-bloco.ts`, Moreau 1988): na passada, o impulso tangente é o que minimiza a energia no disco |jt| ≤ μ·jn·F̂, na métrica da K tangente inteira (`Preparado.k12`). A projeção radial de antes criava energia com K anisotrópica (ponta inclinada, bey × bey). Em pé no plano é bit a bit a radial. O `preparar` mora em `preparar.ts`; a passada são três funções exportadas (`passadaNormal`, `passadaAtrito`, `passadaGiro`), e `tests/sim/atrito-energia.test.ts` roda as mesmas em cenas reais.
Manifold e warm start (manifold ligado e warm start desligado por padrão; os dois desligados = o sim de antes do manifold bit a bit): até 3 pontos
por par no bey × bey (`manifold-beys.ts`) e na roda × estádio (`manifold-roda.ts`), escolhidos em `manifold.ts`;
a normal dos grupos de 2+ pontos sai do LCP em bloco (`bloco.ts`); o warm start casa pontos por proximidade no
mundo (`warm-start.ts`). `impulsos.ts` só tem os ganchos (`GanchosLaco`).
Regras do manifold (rodada 3, claude---(manifold)):
- Energia: num grupo de 2+ pontos, o alvo de um ponto que já separava (v⁻ > 0) tem teto −v⁻ (`warm-start.ts`,
  `tetosDeSeparacao`). Sem atrito, ΔE = Σ Jᵢ·(vᵢ⁻ + alvoᵢ)/2 ≤ 0 (`tests/sim/manifold-energia.test.ts`).
- Bloco: roda uma vez, antes das 4 passadas; o resíduo do LCP no fim vai para `Mundo.diagnostico` (com
  singulares e sem solução; fora do hash). Rodá-lo também entre as passadas não baixou o resíduo (o que
  sobra vem do atrito da última passada) e custou 3× as chamadas.
- Janela: a profundidade é a da normal; ponto que já penetra fica sempre; especulativo só a até
  `janelaProfundidade` do mais fundo; o 1º ponto (CCD) também passa por ela, com a profundidade varrida.
- Normal com teto de 60° (`contorno.ts`, `INCLINACAO_MAXIMA`, herdado do contato de um ponto): num degrau entre
  faixas a face real é horizontal e a normal sai a 60°. Nos 20 duelos P × L, 18% dos pontos com impulso
  estão no teto. A profundidade na normal ((r − ρ)·cos) é a mesma que o laço usa, então janela e solver
  concordam; a aproximação do degrau é do modelo de contato, não do manifold.
- claude---(coice-falso) Normal do par bey × bey (`normal-contato.ts`, chamada por `contato-beys.ts` e
  `manifold-beys.ts`): face de A (perfil a ±1,5 mm dos dois lados, ou a faixa colada quando o ±1,5 mm cai fora) dá
  a normal de A; quina de A (o perfil acaba ali) contra face de P (as duas faixas coladas, por índice) dá a da face
  de P, invertida, se tiver componente na radial de A (senão a de A); quina × quina dá a de A horizontal. Antes, o
  raio 0 de fora do contorno dava uma rampa de 60° nas faixas de borda. Trocar a ordem dos corpos só troca o sinal
  (`tests/sim/normal-par.test.ts`).
- Warm start ligado: o cache entra no `hashMundo` (é estado entre ticks); desligado, o hash é o de antes.

Laboratório (`chao-lab.ts`, `perfil-lab.ts`, `parede-lab.ts`, `contato-parede.ts`): chão analítico (perfil radial, cristas, entalhes) com
altura e normal exatas, sem grade. A parede é um sólido à parte (cones e setores de anel), não entra no campo de altura: lá uma face
íngreme de altura finita dá coice vertical de mentira. Os parâmetros chegam prontos do `content` (JSON) e vão inteiros para o replay.
O contato com a parede é um grupo próprio por corpo e usa o μ e o e da parede (`ParedeLab.contato`).

<!-- claude---(perf-chao) -->
Chão (`chao.ts`, `chao-grade.ts`): quem consulta o chão várias vezes por chamada (ex.: ponta plana do disco) deve usar `amostrarChao(chao, x, z, saida)` com um `AmostraChao` reaproveitado (`{ altura, nx, ny, nz }`), em vez de `altura` + `normal`: célula calculada uma vez e nada alocado (~2,5× mais rápido na grade, nos mesmos bits; teste `tests/sim/chao-bits.test.ts` contra a cópia congelada). Chão sem o método opcional `alturaENormal` cai em `altura` + `normal`.

<!-- claude---(crista-normal) -->
Chão composto (`chao-grade.ts`): a grade com `ressalto` (a Tornado Ridge, em m, que o content já somou em `alturas`) guarda só a base lisa (alturas − relevo nos nós) e soma o relevo analítico de `src/core/ressalto.ts` na consulta, na altura e na normal (derivada exata vezes x/r, z/r). Motivo: o topo da crista (~0,86 mm de raio) é mais estreito que a grade de 1 mm, e a normal bilinear dos gradientes centrais errava 12–20° ali. Sem `ressalto`, os bits de sempre (`tests/sim/chao-bits.test.ts`); normal contra o gradiente da altura e D4c no ponto tocado em `tests/sim/chao-crista.test.ts`.

Velocidade (Node 24, 02-10-2026; medida da época, não refeita): 2 beys em contato contínuo ~26 mil ticks/s (13× o tempo real);
lançados no BB-10 ~50 mil ticks/s; 1 bey sozinho bem mais. O piso do `npm run portao` é 10 mil ticks/s.

<!-- claude---(docs-v1) -->
## Determinismo

Regra 7 do `docs/agentes/LEIA-ME.md`. O `Math.sin/cos/atan2/...` pode diferir em 1 ulp entre versões do V8 e quebrar o replay no
navegador, então `src/sim`, `src/core` e `src/content` não chamam **nenhuma** transcendental do `Math` nem `**` com expoente não inteiro.
Seno, cosseno, arco e hipotenusa vêm de `src/core/trig/` (`senCos`, `atan2`, `acos`, `hypot`, `hypot3`...). As 56 chamadas antigas
saíram no merge `358dcc9` (Tarefa 7 do plano da reta final), inclusive as tabelas `COS`/`SEN` de 32 amostras e as constantes de módulo
(`INCLINACAO_MAXIMA`, `NORMAL_MINIMA`). O teste `tests/arquitetura/sem-transcendentais.test.ts` percorre a árvore do TypeScript e barra chamada nova
(um scanner de texto perdia o código entre template literals). Conferido: os 6 replays dão o mesmo hash no Node e no Chrome
(`src/tools/determinismo/`).

Fora da regra, de propósito: `Math.PI`, `imul`, `round`, `abs`, `min`, `max`, `sqrt`, `%` e `**` com expoente inteiro.
Custo conhecido: `senCos` devolve um objeto novo por chamada; se a vazão apertar, é o primeiro lugar a olhar.
`src/tools/diag/trig-args.ts` e o gancho `trig-args-gancho.ts` mediam o |arg| do `Math` antigo (o maior no sim é ~6,3).
