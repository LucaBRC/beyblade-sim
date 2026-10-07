<!-- claude---(leia-mes) -->
# visao

A tela do simulador no navegador (Three.js): batalha entre dois beys, laboratório, painel de parâmetros e efeitos. É
depuração e vitrine: **só lê o sim, nunca escreve nele**. Roda com `npm run dev`.

## Fronteira

- Bloco `visao` em `tests/arquitetura/fronteiras.ts`: importa tudo de `src/`, pode usar `three` e `tweakpane`, **não** pode usar `node:`.
- O que precisa de disco (Salvar do painel) passa por uma rota do Vite em `src/tools/painel/`, não por aqui.
- Os dados chegam por `carregarDadosNavegador` (`import.meta.glob` de `data/`), o mesmo `validarModulos` do Node.

## Telas

| URL (depois de `npm run dev`) | O que é |
|---|---|
| `/src/tools/visao/` | batalha: dois beys no BB-10 (ou no laboratório, tecla **E**), HUD, VFX, painel F1 |
| `/src/tools/visao/lab/` | laboratório sozinho: dois beys no `lab-padrao` mexido por sliders |
| `/src/tools/visao/modelos/` | vitrine dos 4 beys em `.glb`; não usa o sim |
| `/src/tools/painel-arcade/` | janela dos botões arcade (tecla **J** na batalha), em outra aba ou monitor: `src/tools/painel-arcade/LEIA-ME.md` <!-- claude---(janela-arcade) --> |
| `/src/tools/ajustes/` | janela de ajustes (tecla **F2** na batalha): `src/tools/ajustes/LEIA-ME.md` <!-- claude---(ajustes) --> |

### Batalha (`main.ts`)

Teclas: **Espaço** pausa · **R** relança (semente nova) · **Shift+R** repete a semente · **L** câmera lenta (×0,1) · **M** modelo `.glb` ou contorno da física · **C** marcas de choque ·
**E** cicla BB-10 → lab-padrao → estádios do acervo → BB-10 · **F1** painel de parâmetros · **J** janela dos botões arcade (`canal-arcade.ts`) · **B** preset Arcade ↔ Realista (vale na próxima rodada; da física pura vai ao Realista) <!-- claude---(preset-realista) --> · **F2** janela de ajustes (`canal-ajustes.ts`) <!-- claude---(ajustes) --> ·
**V**, **Q**, **I** efeitos (ver `vfx/LEIA-ME.md`) · **O** câmera viva (look de impacto, `impacto/`) · **T** fonte do rastro · **G** giro visual × ângulo verdadeiro · **N** mudo, **-** e **=** volume (ver `sfx/LEIA-ME.md`).
<!-- claude---(arenas-codex) claude---(main-enxuto) claude---(janela-arcade) as teclas saíram do cabeçalho do main.ts -->
**F9** salva esta rodada como replay <!-- claude---(replay-tela) -->: o estado inicial já resolvido (specs efetivas, regras do Arcade, tuning inteiro com painel F, perfil e ajustes salvos, mesa, ConfigContato, dt, semente) e os comandos com o tick (lançamento, CPU, golpes), mais um hash a cada 1000 ticks (`rodada-replay.ts`, `salvar-rodada.ts`). No app grava em `D:eybladeppeplaysodada-<a>-<b>-s<semente>-t<ticks>.json`; no navegador baixa o JSON. O arquivo roda no Node com `rodarReplay` (`replay.ts`, `versao: 2`) e o hash bate tick a tick com a tela (`tests/tools/replay-tela.test.ts`). Só a semente não repete a partida: o replay é que repete.
**K** / **Shift+K** cicla o modo do bey vermelho / azul (4D: frame e ponta; dual-spin: o lado) e relança com a mesma semente; o nome do modo
aparece na linha do bey no HUD. Bey sem `modos`: K não faz nada. <!-- claude---(sistema-4d) -->

**Escolher o bey:** a batalha não tem tecla para isso; todos os beys, em ordem alfabética dos ids, estão na **tela de seleção** (abaixo). As teclas 1–9 / Shift+1–9 saíram da seleção a pedido do dono (06-10-2026) e a batalha nunca teve um handler delas no código. <!-- claude---(selecao-teclas) --> <!-- claude---(selecao-hud) -->

<!-- claude---(controles-manuais) -->
**Golpes manuais** (só no modo Arcade; o Realista e a física pura não têm, e o replay não os enfileira de novo: reproduz os que estão no arquivo):
1P **Z** Investida · **X** Bloqueio · **D** Desvio; 2P **Num 1 / 2 / 3** (ou **,** **.** **/**; o ponto só vale fora da pausa, onde ele é o passo a passo). **Y** liga e
desliga a CPU do 2P. `?cpu=2p` (a CPU joga o 2P e cede 3 s quando o humano aperta as teclas dele; **sem `?cpu=`, ela só joga se `controles.cpu.ligado` = 1**, e a tecla Y conta como explícita) · `?cpu=nenhuma` · `?cpu=1p` · `?cpu=ambos` (CPU × CPU).
O C é a depuração e o V, B, N e M também têm dono: por isso o Desvio do 1P é o D. O HUD mostra, sob a barra de giro de cada lado, a barra de energia (marcas nos
custos do Desvio, do Bloqueio e da Investida; amarela quando a Investida já pode) e o nome do golpe em uso com a fase da Investida ("INVESTIDA · PREPARANDO / INVESTINDO / RECUPERANDO", "(ERROU)" na recuperação de quem errou; pulsa quando começa; "SEM ENERGIA" por 1 s se o pedido foi recusado).
Código: `interface-batalha.ts` (teclas), `hud/energia.ts` (a barra e o aviso), `batalha.ts` (`Rodada.controle`, criado em `novaRodada` quando recebe a CPU), `../controles/`.

Com a pausa ligada, **.** avança 1 tick e **Shift+.** avança 10 (na batalha e no replay; o render alcança o sim na hora). <!-- claude---(replay-visao) -->

<!-- claude---(arenas-codex) -->
Parâmetros de URL: `?semente=N` (repete uma rodada), `?modo=contorno`, `?painel=1` (painel F1 já aberto), `?estadio=lab` (alias de `lab-padrao`)
ou `?estadio=<id>` (ex.: `estadio-ikpoo-modular`; id desconhecido abre BB-10). Só no `lab-padrao` valem os sliders
(`?altura=45&inclinacao=90&aberturas=3&largura=16&raio=300&crista=1`, em mm e graus). `?replay=<nome>` abre um replay gravado (abaixo).
<!-- claude---(selecao-hud) --> `?a=<id>&b=<id>` escolhe o par (ids de `data/beys`; os dois válidos pulam a seleção, id inválido é ignorado),
`?selecao=1` abre a seleção mesmo com o par, `?comparar=1` abre já na comparação (Tab), `?tecnico=1` abre com o texto técnico (H) à vista.

<!-- claude---(selecao-hud) -->
**S** (ou **Esc**) abre a tela de seleção · **H** mostra/esconde o texto técnico (o HUD de texto de antes, inteiro: linhas dos beys, tempo, semente,
fim, look do VFX, painel, som, janela arcade, replay). S não vale no replay.

### Seleção e HUD novo

<!-- claude---(selecao-hud) -->
- **Abre sozinha** ao entrar sem `?a=` e `?b=`. A grade (mockup `selecao-a`) tem todos os beys de `data/beys` em ordem alfabética, com tipo,
  sentido, massa (soma das peças de `data/parts`) e os modos. A seleção produz uma `Escolha` por lado (`selecao/escolha.ts`: as `pecas` mais o id
  de origem); o editor de combos, quando vier, produz o mesmo tipo.
- **Teclas na seleção:** clique = 1P, botão direito = 2P · **WASD** move o 1P, **setas** o 2P · **Q** / **P**
  aleatório 1P / 2P · **K** / **Shift+K** modo · **E** estádio · **Tab** comparação 1P × 2P (mockup `selecao-c`) · **R** revanche · **X** trocar lados ·
  **Enter** (ou Espaço) LANÇAR · **Esc** volta à batalha sem lançar. O rodapé (mockup `selecao-e`) tem os estádios, a revanche, trocar lados e as
  últimas partidas da sessão (em memória; clique repete com semente nova).
  O botão **⚙** (canto superior direito, `selecao/topo.ts`) abre a janela J como a tecla J; a dica de teclas do topo só mostra Tab, Enter e Esc (a C acrescenta `/` e V). As teclas 1–9 da seleção saíram a pedido do dono (06-10-2026). <!-- claude---(selecao-teclas) -->
- **LANÇAR** monta a rodada e mostra a transição de 2 s (clima do mockup `selecao-d`) com a batalha pausada; depois a rodada anda.
- **HUD novo** (mockup `extra-hud`, `hud/`): barra de giro por bey na escala de 5500 rpm (escolha de design, `ESCALA_RPM` em `hud/marcas.ts`) com
  a marca da troca de ponta lida da spec compilada (F:D a 2500 rpm vem de `data/parts/tips/f-d.ts`; o X:D no Ultimate Balance marca a cadeia dele),
  rodada (os losangos do placar acendem quando houver modo de partida; hoje não há), tempo, feed de choques e saídas (dos `rodada.fatos`, nível pelo
  mesmo critério do VFX) e a chamada "FORTE!" no máximo a cada 6 s de batalha (`hud/chamada.ts`).
- **Imagens:** a foto do `.glb` (`fotos-beys.ts`) quando o modelo existe; até ela chegar, ou sem `.glb`, um retrato gerado (`selecao/retratos.ts`).

<!-- claude---(oficina-tela) -->
**Oficina de combos (`oficina/`, mockup `acervo/mockups-arte/oficina/oficina-a-bancada.png`):** atrás do toggle `arcade.oficina.ligado`
(desligado; liga na janela J, seção Em teste, ou com `?oficina=1` na URL, que liga só naquela página e abre direto na Oficina). Ligada, a
seleção ganha a tecla **O** e o botão **Oficina** no rodapé: a bancada abre com as peças do 1P. Esquerda: os 5 encaixes (**W/S** ou **1–5**);
centro: o bey em vista explodida com as malhas reais de cada peça (o nó `fo-/cw-/mw-/tr-/bo-` do `.glb` de um bey de fábrica que a usa;
sem `.glb`, um disco); direita: as peças do encaixe (**A/D** troca; a que não encaixa fica cinza com cadeado e o motivo, inteiro no hover)
e a aba dos combos salvos (carregar, renomear, apagar); embaixo: massa, altura, ATK/DEF/STA e o selo, tudo do `montarCombo`
(`src/content/oficina-combo.ts`). **G** salva (nome dado pelo dono), **Enter** batalha (o combo vai para a seleção no 1P), **Esc** volta.
O combo salvo vira mais um bey de `dados.beys` (id `combo-<nome>`, no fim de `ids`, marca OFICINA no cartão); desligada, a seleção é a de
antes. Os combos ficam em `D:\beyblade\app\dados\combos-salvos.json`, o MESMO arquivo no app e no `vite serve` (fora do repo; a variável
`BEYBLADE_COMBOS` troca o caminho, para teste e captura): `electron/combos.cjs`, rotas `/__oficina/*` (`electron/protocolo.cjs` e
`src/tools/oficina/plugin-combos.ts`). Replay com combo: `Replay.combos` guarda as peças (não depende do arquivo). Prints:
`node src/tools/diag/oficina-capturar.ts` (com o vite no ar e `BEYBLADE_COMBOS` num temporário).

<!-- claude---(pos-rodada) -->
**Fim da rodada no BB-10 (pós-rodada):** o estádio fica numa mesa de madeira (1,2 × 0,8 m, chão da sala 0,75 m abaixo) e a câmera
abre para mostrá-la. A rodada não congela no resultado: o bey que sai voa por cima da parede, cai na mesa e para; no sleep-out o
perdedor para; o vencedor continua girando até parar sozinho ou até **R**. O resultado é registrado uma vez e aparece na faixa
do `aviso-resultado.ts`. Quem decide é o mundo: `Ciclo` (`vfx/ciclo.ts`) e o passo a passo só seguem depois do resultado se
`rodada.mundo.posRodada` existe. Nos laboratórios (sem mesa) e no replay, o fim é o de antes. Física em `src/sim/LEIA-ME.md` (`posRodada`).

### Replay na batalha

<!-- claude---(replay-visao) -->
`/src/tools/visao/?replay=duelo-pegasus-ldrago` abre `tests/replays/duelo-pegasus-ldrago.json` (`?replay=sem-manifold/duelo-pegasus-ldrago`, a subpasta). O
nome passa por `^[a-z0-9/-]+$` antes do `fetch('/tests/replays/<nome>.json')`: o Vite serve o JSON cru, e um arquivo que não existe volta como o
`index.html` do fallback de SPA (a visão confere o tipo e diz "não encontrado"). Só replays de 2 beys (os `solo-*` não abrem).

- **Mesma montagem do Node:** o mundo sai de `montarMundoDoReplay` (`src/tools/replay.ts`), a mesma função do `rodarReplay`; os comandos entram pela
  fila no tick deles. A pasta `sem-manifold/` liga `{ manifold: false, warmStart: false }`, como o teste dela (o formato do replay não guarda isso).
- **Conferência ao vivo:** cada tick passa pelo `avancar` da batalha (o caminho do laço de quadro). Em todo tick com hash gravado (a cada `HASH_A_CADA`
  e no último) a visão calcula `hashMundo` e compara: o HUD mostra `tick N · hash ok (k/total)` ou `DIVERGIU no tick N (gravado …, obtido …)`. Os fatos
  de contato do VFX ficam ligados: são só saída, fora do hash.
- **Fim:** o replay anda até o último tick (o fim da rodada pelas regras não para nada) e mostra `FIM DO REPLAY` com o placar. **R** recomeça; os
  números, a tecla **E**, os sliders e o painel F1 não valem no replay (mudariam o resultado).
- Teste sem tela: `tests/tools/replay-visao.test.ts` (os 3 replays de duelo inteiros pelo caminho da visão).

### Laboratório na batalha

<!-- claude---(arenas-codex) -->
A tecla **E** percorre `bb10`, `lab-padrao` e os outros ids na ordem de `dados.laboratorios` (carga ordenada por arquivo).
Hoje (23 ids; `bb10` abre o ciclo, o laboratório vem logo depois e os estádios de grade seguem em ordem alfabética do arquivo): `bb10` → `lab-padrao` → `arena` → `bb10-liso` → `bb10-sem-bacia` → <!-- claude---(leva-estadios-outros) -->
`burst-custom` → `caneruyank-octogono` → `ds-dead-or-alive` → `ds-gravel` → `ds-ice` → `ds-normal` → `ds-tournament` → `dump-bb2` → `dump-bb3` → `dump-bb4-sem-bolsos` → `dump-bb4` → `dump-bb5` → `dump-bb6` → `estadio-cardavid3234` → `estadio-ikpoo-modular` → `hexagono-fixed` → `hexagono-flatbottom` → `pigworthy-centro` → `bb10`
(só o laboratório padrão ficou; os outros cinco `lab-*` foram apagados em 04-10-2026). Origem: `arena` = beyblade-arena; `bb10*` = o BB-10 (bb_1 do dump) e as variantes de teste; `dump-bb*` = bb_2 a bb_6 do 3DS (leva 4);
`estadio-*` = os modelos do dono (Cardavid3234, ikpoo); `ds-*` = as 5 fases do Metal Fusion do DS; `hexagono-*`, `pigworthy-centro` e `caneruyank-octogono` = STL do Thingiverse; `burst-custom` = o Tinkercad do dono. Cores:
`cores-estadio.ts` dá piso, parede e topo da parede aos 10 novos (`ds-*` da textura do rip, o resto palpite ou o `obj.mtl`, a fonte de cada um na tabela); os outros ficam no degradê por altura. Medidas e escalas: `data/estadios/LEIA-ME.md`.
O HUD mostra o nome do dado, altura da parede, número de saídas e raio do piso nas arenas novas.
No `lab-padrao` aparece o painel de sliders de `lab/painel.ts` (altura e inclinação da parede, número e largura das aberturas, raio do piso, **caixa da crista**
liga/desliga, semente). Mexer num slider recompila o estádio e relança com a mesma semente. A caixa da crista tira a crista de `lab-padrao` (`?crista=0`).
Os sliders reescrevem os valores em `variante` e mantêm o rótulo anterior do padrão. Nas outras arenas o painel fica escondido
e a compilação usa o dado original com tuning (veja `src/tools/painel/LEIA-ME.md` para o que o F1 pode mexer no lab).

## Arquivos

| Arquivo | O que faz |
|---|---|
| `main.ts`, `index.html` | a tela de batalha: laço de quadro, teclas, ligação de tudo <!-- claude---(a1-colunas) -->; `efeitos-visao.ts` monta VFX, Impacto, MetalTela, som e depuração; `iniciar-visao.ts` carrega o `?replay=` e abre a 1ª rodada |
| `batalha.ts` | a rodada: monta o mundo, lança (lançamento normal perturbado pela semente), avança um tick, relata choques e o fim; `criarContexto` do BB-10 |
| `estadio-visao.ts` | `montarEstadio`: BB-10 (grade) ou laboratório (chão analítico) → contexto da rodada e malhas |
| `ciclo-estadio.ts` | ciclo puro de ids e seleção por URL, com o alias `lab` → `lab-padrao` | <!-- claude---(arenas-codex) -->
| `cores-estadio.ts` | paleta (piso, parede, topo) dos estádios novos da leva 9; `malhaEstadio` (`cena.ts`) pinta por zona quando recebe `zonas` <!-- claude---(leva-estadios-outros) --> |
| `cena.ts`, `contorno-malha.ts` | estádio em grade, bey pelo contorno da física |
| `depuracao.ts`, `depuracao-choque.ts`, `choque-ponto.ts` | modo de depuração (C): quem atacou × quem tomou, impulso, velocidades, eixo, rastro e ponto verde; ponto de reserva do choque quando o contato some no tick (claude---(debug-c)) |
| `modelos-batalha.ts` | bey bonito em `.glb` (`public/modelos/`, gerado por `npm run pipeline:modelos`; não versionado) |
| `hud.ts` | texto técnico do HUD (tecla H): nomes, rpm, placar da rodada, fato que encerrou |
| `interface-batalha.ts` | a ligação com a seleção (S), a transição, o HUD novo e o H; lê `?a`, `?b`, `?selecao`, `?comparar`, `?tecnico` <!-- claude---(selecao-hud) --> |
| `selecao/` | tela de seleção: `escolha.ts` (o tipo da escolha), `ficha.ts` (números do cartão), `historico.ts` (revanche, trocar lados), `tela.ts` (estado e teclas), `grade.ts`, `lado.ts`, `comparacao.ts`, `rodape.ts`, `transicao.ts`, `retratos.ts` e o CSS <!-- claude---(selecao-hud) --> |
| `hud/` | HUD novo: `marcas.ts` (escala e marcas de troca), `chamada.ts` (limite de frequência), `eventos.ts` (feed), `barra-lado.ts`, `hud-tela.ts`, `hud.css` <!-- claude---(selecao-hud) --> |
| `lancamento/` | a tela de lançamento do modo Arcade (só com o toggle `arcade.lancador.ligado`): `agulha.ts` (agulha, posição → força, faixa verde, perfeito), `travar.ts` (a força travada vira os comandos `lancar`), `tela-lancamento.ts`, `linha.ts`, `lancamento.css`. Teclas: 1P **Espaço** ou clique na barra; 2P **Num 0** ou **Enter** (livres); a CPU não tem barra <!-- claude---(tela-lancamento) --> |
| `hud/energia.ts` | a barra de energia dos golpes manuais e o selo do golpe em uso, sob a barra de giro <!-- claude---(controles-manuais) --> |
| `aviso-resultado.ts` | a faixa de vitória por cima da cena (quem venceu e por quê), sem pausar; `main.ts` chama `mostrarAviso(rodada)` por quadro <!-- claude---(pos-rodada) --> |
| `mesa-visao.ts` | a mesa de madeira (textura procedural em `CanvasTexture`), os pés e o chão da sala, da `Mesa` do contexto <!-- claude---(pos-rodada) --> |
| `modos-visao.ts` | o modo escolhido de cada lado (K / Shift+K), sobre as funções puras de `content/modos-bey.ts` <!-- claude---(sistema-4d) --> |
| `replay-visao.ts` | `?replay=<nome>`: carga do JSON, sessão (montagem do `rodarReplay`, conferência dos hashes, fim) e o avanço tick a tick da pausa |
| `painel.ts`, `painel-estilo.ts` | painel F1 (Tweakpane), ver `src/tools/painel/LEIA-ME.md` |
| `canal-arcade.ts`, `fotos-beys.ts` | o lado da batalha da janela arcade (canal, tecla J, preset Arcade / Realista / Física pura e tecla B, Salvar pelo F1) e as fotos `.glb` dos cartões dela <!-- claude---(janela-arcade) claude---(preset-realista) --> |
| `preset-guardado.ts` | o preset da batalha lembrado no `localStorage` (sem ele, Arcade) <!-- claude---(preset-realista) --> |
| `canal-ajustes.ts` | o lado da batalha da janela de ajustes (tecla F2, mudanças no `Painel`, perfil ativo por cima do tuning, teclas, Salvar); criado pelo `Painel`, sem linha no `main.ts` <!-- claude---(ajustes) --> |
| `lab/` | `main.ts` (tela do laboratório sozinho), `painel.ts` (sliders e `variante`), `malha-lab.ts` (piso e parede) |
| `modelos/` | vitrine `.glb` |
| `vfx/` | efeitos vindos dos fatos do sim (`vfx/LEIA-ME.md`) |
| `impacto/` | o look padrão "impacto (arena)" (abaixo) <!-- claude---(impacto-arena) --> |

## Os botões

A visão não tem parâmetro de física. Os sliders do laboratório e o painel F1 (que mexe nos números calibráveis do catálogo,
[`docs/parametros.md`](../../../docs/parametros.md)) só mudam o que o `content` entrega ao sim; a rodada seguinte já nasce com eles.
Mudar o look ou a qualidade do VFX é em `vfx/` (`looks.ts`, `QUALIDADES`).

## Como estender

- **Tecla ou slider novo:** ramo em `main.ts` (batalha) ou controle em `CONTROLES` de `lab/painel.ts` (o `variante` aplica no `EstadioLab`).
- **Estádio novo na troca da tecla E:** um novo `data/estadios/lab-<id>.ts` carregado entra automaticamente no ciclo; não precisa alterar `main.ts`. <!-- claude---(arenas-codex) -->
- **Efeito novo:** `vfx/` (receita + chamada; veja o LEIA-ME de lá). O efeito lê fatos; nunca mexe no mundo.
- Regra: nada aqui escreve em `Mundo`, `Corpo` ou na fila de comandos fora do lançamento da rodada (`batalha.ts`) e dos golpes manuais (`Rodada.controle`, que enfileira antes de cada passo; só a rodada ao vivo, nunca o replay). <!-- claude---(controles-manuais) -->

## Exceção de determinismo

A visão roda o sim no navegador: é onde o `Math.sin/cos/atan2` do motor do navegador entraria no estado. Desde `358dcc9` o sim, o core e o
content não chamam nenhuma (`src/sim/LEIA-ME.md`, "Determinismo"). <!-- claude---(docs-v1) --> O que a visão em si calcula (poses, malhas, câmera) não volta para o sim.

<!-- claude---(vfx-opus) -->
`/src/tools/visao/vfx-demo/?direcao=A|B|C&cena=<id>` monta a folha de 8 quadros de um efeito sobre o BB-10 e os .glb (roteiro em `cenas.ts` e
`cenas-movimento.ts`, sem o sim); `?medir=A|B|C|0&cena=rastro` mede o custo de GPU (`medir.ts`). Precisa de `public/modelos/` (copie do master).

<!-- claude---(impacto-arena) -->
### Look de impacto (`impacto/`, o padrão desde 03-10-2026)

A sensação de impacto do beyblade-arena (relatório em `D:/beyblade/acervo/planos/inspiracao-arena-camera-impacto.md`), sem faísca,
sem aura, sem bloom e sem congelar a tela. É a direção **D** de `vfx/direcoes/` (ligá-la desliga o emissor antigo e o rastro de linha,
que é depuração e volta nos looks antigos) mais a fachada `impacto/impacto.ts`, que o `main.ts` chama no lugar do `controles.update()`. **V** passa pelos outros looks, que
voltam como eram (câmera fixa, tremor antigo).

| Arquivo | Faz |
|---|---|
| `camera-viva.ts` | órbita 0,09 rad/s, balanço ±0,08 R, alvo = meio dos beys × 0,55, raio (1,62 R + 0,5 · distância) · (1 − 0,12 · soco), piso de ~26°, entrada 35% mais aberta; puro |
| `abalo.ts` | soco (raio −12%, FOV −3,6°, some em ~0,42 s) e tremor por roll + pitch (sen 47t, sen 31t, teto ~4,6°/1,8°) em todo choque, pelo impulso / forte arcade; puro |
| `ondas.ts`, `tela-impacto.ts` | trem de frentes no piso (nasce a 22%, sen(π·t), 0,42 s) e a poça de luz (0,26 s); as malhas, aquecidas na carga |
| `reacao.ts` | evento → abalo, ondas, luzes e clarão por nível (limiares arcade do som; a rajada vira uma onda só) |
| `fim-rodada.ts` | blackout (−55% / −50%, 0,55 s); <!-- claude---(ux-efeitos) --> a câmera lenta do KO saiu em 07-10-2026: o fim passa em velocidade normal |
| `impacto.ts` | a fachada: luzes do `Palco` seguindo os beys (nenhuma luz nova), mouse e tecla **O** |

- **O**: liga e desliga a câmera viva, a "câmera orbital" da J (`arcade.visual.cameraOrbital`, padrão ligada; a escolha fica no painel e a J a salva). Arrastar ou girar a roda pausa; ela volta 3 s depois de soltar, do ângulo onde ficou.
- `?manga=1`: quadro de mangá (a sobreposição anime) no fortíssimo, no máximo 1 por rodada. `?limiares=a,b,c,d` troca os níveis.
- <!-- claude---(fim-epico) --> `?fimEpico=0` desliga a espera do fim (ligada por padrão; só o desenho, o sim e os replays não mudam): a faixa do resultado e
  o HUD só contam quem venceu depois que o fim passa na tela e um respiro de 0,9 s (`impacto/fim-epico.ts`). Sem texto grande na tela (o anúncio
  "K.O.!"/"SLEEP OUT!" saiu a pedido do dono). <!-- claude---(ux-efeitos) --> O replay do golpe decisivo em câmera lenta (`?golpeFinal=1`) e a câmera lenta
  do KO saíram em 07-10-2026 a pedido do dono; o histórico e os números estão em `docs/agentes/diagnostico-batalhas.md`.
- <!-- claude---(vfx-epico) --> `?epico=1` (desligado; só o desenho): o `?fimEpico=1` e as partículas na direção padrão (`vfx/direcoes/epico.ts`,
  mesma sigla D, então o look de impacto segue inteiro). Estrela dourada e flash nas cores dos dois beys em cada choque, faíscas laranja que caem e
  quicam, onda de choque e linhas de impacto no piso do forte para cima, jorro de faíscas no atrito e na parede, riscos de velocidade e rastro de
  giro na cor do bey, rastro no lançamento e anel no pouso, explosão no ring out e o anel que se fecha no sleep out. Tudo opaco e de borda dura:
  aditivo claro some no estádio branco (conferido no Chromium).
- O fim dispara quando o RENDER chega no tick do resultado; quem saiu conta no enquadramento só durante o voo (1,2 s).
- Capturas e custo: `src/tools/diag/impacto/` (`capturar.ts` quadro a quadro num relógio virtual, `custo.ts` pela fila).


### Atributos do dono na seleção (claude---(painel-j))

Ao lado das barras ATK / DEF / STA de cada jogador, **−** e **+** (passo 0,05 na escala de 0–2; **0,25 na nota 0–10** do Atributos v3, que é o padrão; preso em `limiteMin`..`limiteMax` de `data/arcade.ts`; claude---(j-ajustes)) e **padrão**
(volta ao valor das peças; só aparece quando há ajuste). O número mostra o efetivo e fica âmbar com • quando personalizado. Um dono só:
`selecao/ajuste.ts` (`AjusteDoDono`, criado no `main.ts`) guarda `{ valor }` por bey e atributo no `localStorage` (`beyblade.ajuste-atributos`,
com try/catch) e o `main.ts` o passa a `novaRodada(..., ajuste)` em **todo** lançamento (R, K, E, janela J, LANÇAR). O ajuste entra em
`regras.corpos` (o que o replay guarda). Vale só onde há atributos: no Arcade; o Realista e a Física pura não têm dano e ignoram.


## Série ao vivo e relógio da rodada (`arcade.partida.*`, desligados por padrão) <!-- claude---(batalha-serie-relogio) -->

Dois toggles na seção **Em teste** da janela J (valem em qualquer preset): `arcade.partida.serie` (0/1) e `arcade.partida.relogioS` (s; 0 = sem relógio;
25 liga a rodada de 25 s). `?serie=1` na URL liga a série sem passar pelo painel. Lógica pura em `src/game/serie.ts` (placar entre rodadas, revanche) e
`src/game/relogio.ts` (desempate pela barra de giro ω ÷ ω aos 0,2 s, folga `arcade.partida.folgaGiro` = 0,03; abaixo disso é empate e a rodada se repete);
a ligação com a tela está em `serie-visao.ts` (HUD e aviso leem dali). O relógio só encerra a **leitura** da rodada (`avancar` em `batalha.ts`): o sim
continua e o hash não muda. Com a série ligada: **R** depois do resultado = próxima rodada, depois do fim da série = revanche, no meio da rodada = anula a
rodada sem pontuar; trocar o par, o estádio ou o preset recomeça a série. Pontos por fim: `data/regras.ts` (ring-out e sleep-out) e 1 para o relógio.
Medida e o que conferir na tela: `docs/agentes/nuvem/batalha-serie-relogio-resultado.md`.

## Lançador 3D e cenário do 3DS (`arcade.lancador3d.ligado` e `arcade.cenario.escolha`, desligados por padrão) <!-- claude---(leva-lancador-cenario) -->

Duas opções de **só desenho** na seção **Em teste → Visual da batalha** da janela J (valem em qualquer preset; nada de física, nada no hash, o replay não as lê):
- **Lançador 3D** (0/1, vale na próxima rodada): enquanto a rodada está no tick 0 (a contagem 3-2-1 da seleção, a barra de força ou o R), um lançador azul e
  branco por lado segura o bey no ponto de lançamento, virado para a mira (o `lancar` do tick 0 na fila). No primeiro tick o ripper é puxado para trás e o
  lançador sobe, recua e some (0,5 s de tela). Os beys, nesse tick 0, são desenhados no ponto (antes ficavam na origem). Código: `lancador-3d/` (`pose.ts` e
  `animacao.ts` puros, `lancador-visual.ts` em Three), ligado em `cena-extra.ts`. O glb é `public/modelos/lancador.glb`.
- **Cenário** (0 = nenhum; 1 a 7 = bg1 a bg6 e o bg da demo; vale na hora): chão, parede panorâmica e céu do 3DS em volta do estádio e da mesa, a parede a 8 raios do
  estádio, material sem luz dos dois lados (`cenario/`: `lista.ts`, `cenario-visual.ts`). Fora de `estadio.malhas` (a tecla E não o apaga).

Ligar na hora, para ver: janela J (**J**) → Em teste → Visual da batalha. Os glb não são versionados: `npm run pipeline:cena` (Blender sem janela, 1 min) os faz no acervo e já os copia para `public/modelos/`; `npm run pipeline:cena -- --so instalar` só copia (é o passo de quem já tem os glb no acervo: não precisa do Blender nem dos 46 beys do `pipeline:modelos`, que também os copia; `pipeline/modelos-cena.ts`). Sem o glb a opção não faz nada (aviso no console). Testes:
`tests/tools/lancador-cenario-opcoes.test.ts`, `lancador-3d-pose.test.ts`, `tests/pipeline/cena-glb.test.ts`.

## Comparação do Tab em 3D (`arcade.selecao.comparacao3d`, desligada por padrão) <!-- claude---(comparacao-3d) -->

Só desenho, em **Em teste → Visual da batalha** da janela J (vale no próximo Tab; `?comparacao3d=1` na URL força ligada para testar). Com ele ligado, a comparação
do Tab mostra cada bey **de lado, o corpo inteiro** (face, clear wheel, metal wheel, track e ponta), girando devagar (16 s por volta, elevação de 12° para ver a
ponta), a partir do glb real. **Um contexto WebGL só**: o `Giro3D` dos painéis do topo (`c/giro-3d.ts`) desenha também essa vista (`vistaDeLado`, um viewport menor do
mesmo renderer) com o mesmo `Modelos`, então abrir e fechar o Tab não cria nem solta GPU nem parseia glb de novo. `c/giro-vista.ts` guarda as opções, a conta do
enquadramento (`distanciaDaCamera`, `raioEmTornoDoEixo`) e o bey de cada lado, sem WebGL (testável). `selecao/comparacao-3d.ts` cuida do ciclo: cada abertura do Tab é uma
**geração**, e glb que chega depois de fechar ou reabrir é ignorado; os canvases voltam aos retratos depois de cada reescrita do HTML. Bey sem glb (ou enquanto carrega)
fica com a imagem de hoje (`.tem3d` só entra quando o modelo chega). CSS sob `.comp.c3d`.

## Variações na grade (`arcade.selecao.variacoes`: 0 = Soltas, o padrão; 1 = Agrupadas) <!-- claude---(variacoes-grade) -->

Escolha na janela J (**Em teste → Partida e telas → "Variações na grade"**); `?variacoes=agrupadas|soltas` na URL ganha. **Soltas**: um cartão por bey, na ordem da grade
agrupada (besta, representante primeiro, depois o id), sem dropdown e sem a tecla V (a dica do topo some com o "V variações"). **Agrupadas**: o dropdown de antes (um cartão
por besta, `grupos-c.ts` e `variacoes-c.ts`). Trocar a opção refaz só os cartões na hora (`GradeC.usarAgrupadas`; a tela confere ao abrir, a cada desenho e quando o mouse ou o
foco voltam); filtros, busca, Tab e a marcação 1P/2P seguem nos dois modos.
