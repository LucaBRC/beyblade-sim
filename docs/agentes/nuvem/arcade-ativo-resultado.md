<!-- claude---(arcade-ativo) tarefa de design de 04-10-2026; nenhum código mexido, nenhuma medida rodada -->
# Arcade ativo: 4 propostas de refinamento (design)

Base lida: `src/game/{golpes,investida,controles,cpu}.ts`, `src/sim/arcade-golpes.ts`, `data/controles.ts`,
`data/tuning/controles.ts`, spec `2026-10-04-gameplay-v2-design.md` (§6) e a spec do modo Arcade.
**Não rodei medida nem protótipo**: tudo abaixo é raciocínio sobre o código; os números citados são os dos arquivos.

## 1. Diagnóstico do que existe

- **Só a Investida está ligada** (`ligado: 0` nas três, e a CPU também fica desligada por padrão). O "triângulo"
  hoje não existe em jogo: com um golpe só não há decisão de leitura/resposta.
- **Investida:** mira travada na preparação (0,25 s, previsão ≤ 0,3 s, `puxada` 0,55), depois impulso único de 0,7 m/s
  em linha reta, janela até 0,7 s, teto do choque ×3. Errar custa recuperação 1,1 s com defesa 0,6; acertar, 0,6 s
  com defesa 0,85. A força vem do impulso, não de multiplicador (decisão do plano v2).
- **Custo:** barra de 0,7 inicial, +0,3/s, +0,11 por batida; a Investida custa 1,0. Ou seja, **uma Investida a cada ~3,3 s**,
  e o erro custa 1,1 s de exposição: a barra e a punição quase não pesam sozinhas (o plano v2 já diz: "a barra se paga em
  1,5–3,2 s, não pesa na decisão").
- **Mira × pergunta do dono ("segue o outro e dá uma pancada?"):** hoje não segue. Contra um rival que muda de rumo
  nos 0,25 s da preparação + 0,7 s da estocada, a linha reta erra. Isso é **lido como justo** (o rival pode desviar), mas só
  se o jogador *vir* a mira e o rival *vir* o aviso. O HUD tem `mira` e `fase` no estado (`EstadoControles`), então a
  base de leitura existe.
- **Status:** ATK/DEF/STA entram só pelo dano do choque (M da tanh) e pelo relógio passivo; **nenhum status mexe em golpe**
  (impulso, duração, custo e recuperação são constantes). SPD nem existe no Arcade. Resultado: o mesmo golpe sai igual
  para um Pegasus e para um Libra.
- **Posição/órbita:** só o Desvio mexe (afasta e puxa ao centro perto da borda). Sem ele ligado, o jogador não tem como
  segurar a borda nem sair dela; o ímã do centro (`arcade.imaCentro`) faz isso sozinho, o que tira decisão do jogador.

## 2. As quatro propostas

Todas atrás de toggle novo **desligado**; com o toggle desligado nada de comando novo entra na fila, então hashes e replays
não mudam (mesma garantia do `golpeLigado`).

### A. "Investida em duas fases" (guiada só na preparação + 1 correção na estocada)

- **O que muda:** a mira continua travada, mas a preparação passa a *seguir* o rival (mira reatualizada a cada tick
  até o último 0,08 s, quando trava) e a estocada ganha **um único** ajuste de rota: se o rival saiu do cone de ±15° da
  mira, o jogador (ou a CPU) pode gastar 0,15 da barra para um "toque" que gira a direção até 20° (um segundo `ComandoImpulso`
  lateral). Sem perseguição contínua.
- **Por que é mais divertido:** responde a pergunta do dono (segue e dá a pancada) sem virar míssil; o aviso final (0,08 s travada) é
  a janela de leitura do rival; errar por pouco deixa de ser sorte.
- **Custo:** `src/game/investida.ts` (atualizar `mira` na preparação), `src/game/golpes.ts` (direção do toque),
  `data/controles.ts` + `data/tuning/controles.ts` (3 números: `seguirAteS`, `cone`, `toqueCusto`), `src/game/controles.ts`
  (pedido `corrigir`). ~120 linhas novas; arquivo novo `src/game/investida-toque.ts` para ficar ≤ 200 linhas.
- **Replay/determinismo:** só entra comando novo (`impulso` com `tick`), tudo função da foto; mira e rotação usam só +−×÷ e sqrt
  (girar por ângulo fixo = multiplicar por (cos, sen) **pré-calculados em constante**, nunca chamar trig no laço).
  Risco baixo: o comando já vai à fila de replay.
- **Teste de aceitação jogável:** 10 partidas contra a CPU de hoje; o jogador acerta ≥ 6 de 10 Investidas em rival que
  anda (hoje a medida de `investida-medida.ts` dá a linha de base) e consegue dizer, em 5 partidas, "errei porque o rival saiu do cone".

### B. "Investida teleguiada" (perseguição contínua) × mira travada

| | Mira travada (hoje) | Teleguiada |
|---|---|---|
| Leitura | Fácil: o aviso mostra a reta | Difícil: a trajetória muda no ar |
| Contra-jogo | Desvio/qualquer mudança de rumo vence | Só Bloqueio ou distância; Desvio perde força |
| Habilidade | Escolher o momento | Quase nenhuma (aperta e acerta) |
| Determinismo | Trivial | Ok, **se** limitado (ver abaixo) |
| Risco de design | Parece "errada" ao jogador | Domina o triângulo e mata o Desvio |

- **Se for feita:** `puxada` vira taxa de curva limitada (`curvaMaxPorS` em fração do vetor, ex.: 40%/s), aplicada como Δv
  por tick (`impulso` pequeno por tick, **um comando por tick**, todos no replay) na estocada de 0,3 s. Só + − × ÷ e sqrt; nenhum
  estado fora da foto. Cada Δv gasta giro (`custoGiro`) para a perseguição ter preço.
- **Custo:** `investida.ts` (estocada passa de 1 comando para N), `controles.ts`, `data/*`; ~150 linhas, arquivo novo `investida-segue.ts`.
- **Risco para replay:** moderado: aumenta bastante o número de comandos por rodada (≈ 20 por estocada) e o `numerosGolpes` não pode mudar
  de formato. Mantém o hash se o toggle estiver desligado.
- **Aceitação:** a CPU difícil com Desvio **não** pode cair abaixo de ~35% de vitória contra a Investida teleguiada
  (senão ela quebrou o triângulo). Medida leve: 20 sementes, CPU difícil × CPU de hoje.
- **Veredito:** só como opção de dificuldade fácil (fraca, 40%/s limitada), **não como padrão**.

### C. "Posição e órbita": inclinar o bey e segurar a borda

- **O que muda:** o jogador ganha um controle contínuo de baixo custo, *sem barra*: **Inclinar** (segurar, direção ± ao
  centro/borda). Inclinar vira um `ComandoImpulso` pequeno contínuo (tipo 0,15 m/s²) que troca o ângulo da trajetória,
  limitado pela STA/SPD (ver 3). Ele não é golpe: não abre janela, não tem triângulo. Serve para segurar a borda
  (menos ímã automático) e para se posicionar antes da Investida.
- **Por que é mais divertido:** dá ao jogador o que fazer **entre** os golpes, em vez de esperar a barra encher (3,3 s entre Investidas é muito tempo parado).
- **Custo:** `src/game/controles.ts` (novo pedido contínuo), `src/game/orbita.ts` (novo, ≤ 200 linhas), `data/controles.ts` (`orbita.*`), UI
  em `src/tools/visao/` (tecla), CPU (`cpu.ts`) para usar também.
- **Risco para replay:** moderado: comandos de impulso a cada tick enquanto segura; resolve com limite de taxa (1 comando a cada 3 ticks).
  Interage com o ímã do centro: precisa definir quem ganha (proposta: o Inclinar soma a aceleração, nunca anula o ímã).
- **Aceitação:** em 5 partidas, o jogador consegue ficar ≥ 70% do tempo dentro de 0,8 do raio sem ímã e sem ring-out forçado;
  a CPU de hoje (sem Inclinar) sai da borda mais vezes que o jogador.

### D. "Especial por giro" (o `impulso` da spec como comando de anime)

- **O que muda:** um quarto comando, **Especial**, que gasta **giro** (não barra): ex.: 8% do ω inicial. Faz uma Investida
  "completa" (preparação mais longa 0,45 s, estocada com `tetoChoque` ×5, ataque 1,6) e deixa o bey sem giro extra se errar. Tem
  uma condição: só destrava com ≥ 60% de giro (se não, o giro é tão baixo que o Especial mataria o jogador) **e** barra cheia.
- **Por que é mais divertido:** vira o clímax da partida, com risco real (se errar, perde a rodada); o momento de usar o Especial
  é leitura de situação (giro dele × giro meu).
- **Custo:** `data/controles.ts` (`especial.*`), `src/game/golpes.ts` (variante), `src/game/investida.ts` (parâmetros por variante),
  CPU (`cpu.ts`) com política simples. `custoGiro` já existe no `ComandoImpulso`, então **não há comando novo no sim**.
- **Risco:** o mais barato de replay (só comandos que já existem); o risco é de balanceamento: o plano v2 já tirou o
  "especial" como categoria de ponto. Aqui ele é ação, como o plano pede.
- **Aceitação:** o Especial acerta ≥ 50% quando usado com leitura (rival parado/recuperando) e perde a rodada ≥ 60% das vezes que erra
  com giro < 60% do rival.

## 3. Status (ATK/DEF/STA/SPD) em cada golpe, valendo para qualquer proposta

Princípio do plano v2: a força vem do impulso, **não** de um multiplicador de ATK no dano (a curva M comprime). Então os status
mexem em **tempo e alcance**, não no dano extra:

| Golpe | ATK | DEF | STA | SPD |
|---|---|---|---|---|
| Investida | +impulso (até +25%) | — | −`custoGiro` | −preparação (até −0,06 s) |
| Bloqueio | — | +duração e `defesa` | +`perfeitoS` | — |
| Desvio | — | — | −`custoGiro` do giroPonta | +`impulso` e `velocidadeMax` |
| Recuperação | — | +`recuperacaoDefesa` | — | −`recuperacaoS` (até −0,1 s) |

Escala sempre `1 + k·(atributo − 1)` com k fixo e pequeno (≤ 0,25), preso à faixa 0,7–1,5 dos atributos. SPD ainda não existe
no Arcade: nesta fase usar STA/ATK e deixar a coluna SPD para quando o atributo existir.

## 4. Comparação

| | A. Duas fases | B. Teleguiada | C. Órbita | D. Especial |
|---|---|---|---|---|
| Leitura/resposta | melhora (aviso final) | piora | neutra | melhora (aviso longo) |
| Ritmo/custo | neutro | quebra o triângulo | enche o tempo vazio | cria clímax |
| Profundidade | + | − | ++ | + |
| Responde ao dono ("segue e bate") | sim, com limite | sim, forte | não | não |
| Esforço (arquivos) | 4 + 1 novo | 3 + 1 novo | 5 + 1 novo | 4 |
| Risco de replay | baixo | médio | médio | baixo |

## 5. Recomendação

1. **Primeiro A** (Investida em duas fases). É a resposta direta à pergunta do dono, barata, e mantém a mira legível.
   Antes dela, ligar o triângulo completo (`bloqueio.ligado`, `desvio.ligado`) numa medida leve: sem isso nenhuma
   proposta tem contra-jogo para ser avaliada.
2. **Depois C** (Inclinar): ataca o problema real de ritmo (3,3 s parado entre golpes) sem mexer no triângulo.
3. **D** quando A e C estiverem aprovados; **B** só como dificuldade fácil, nunca como padrão.
4. Os status da seção 3 entram junto com A (só `impulso` e `preparação`).

## 6. Medida pedida (não feita)

Protótipo não fiz: a decisão A × B se resolve melhor jogando; a medida leve (CPU difícil × CPU de hoje, ~20 sementes)
fica para quando A for implementada. Comando previsto: `npm run medir -- <script-novo>`.
