<!-- claude---(janela-arcade) -->
# painel-arcade

A janela dos botões arcade da batalha, numa aba ou num monitor ao lado: sliders com hover, botões de ação e os cartões
dos beys por tipo. A tela do jogo fica limpa. É ferramenta de desenvolvimento, como a visão.

## Abrir

1. `npm run dev` e a batalha em `/src/tools/visao/`.
2. Na batalha, a tecla **J** abre a janela (`window.open`, sempre a mesma aba). Também dá para abrir `/src/tools/painel-arcade/`
   direto, **no mesmo endereço da batalha** (o `BroadcastChannel` só liga abas da mesma origem: `localhost` e `127.0.0.1` não se falam).

Sem a batalha aberta, o topo da janela avisa em cerca de 1 s. Se a batalha abrir depois, a janela liga sozinha no primeiro lançamento.

## Como funciona

- **Canal:** `BroadcastChannel('beyblade-arcade')`. O protocolo (montar e ler, só SI) está em `protocolo.ts`. O lado da batalha é
  `src/tools/visao/canal-arcade.ts`.
- **Um dono só do estado:** os valores entram no mesmo estado do painel F1 (`Painel.mudar`). A janela manda só a chave que o dono
  arrastou e mostra o que a batalha devolve: ao abrir, a cada lançamento e depois de salvar. Os valores valem a partir da próxima
  rodada. **Relançar** e **Repetir semente** relançam, e escolher um bey relança com o par e semente nova.
- **Preset** (claude---(preset-realista)): três botões, **Arcade** (o modo Arcade de hoje: `data/arcade.ts` + tuning + os sliders),
  **Realista** (o arcade de antes do modo Arcade, commit `f80447b`: `data/presets-arcade.ts`, compilado por `arcadeDoPreset` em
  `src/content/presets-arcade.ts`; os sliders valem por cima dele, ver abaixo) e **Física pura** (`ARCADE_NEUTRO`). Vale a partir da próxima rodada
  (`novaRodada(..., arcade)`), a tecla **B** da batalha alterna Arcade ↔ Realista e a batalha lembra a escolha no `localStorage`
  (`visao/preset-guardado.ts`; sem ele, Arcade). O HUD mostra o preset da rodada. A mensagem antiga `fisica-pura` (a janela F2 usa)
  continua: liga = Física pura, desliga = Arcade. Não mexe no `fisica.lancadorRpm`. No replay, a troca de par e o preset não valem.
- **Sliders por preset** (claude---(painel-j)): a janela mostra os valores do preset ativo. No **Arcade** o slider vai ao estado do F1 (como sempre). No
  **Realista** vai para um mapa do `CanalArcade` (`sobre`), preso na faixa, e `arcadeDoPreset(dados, 'realista', sobre)` o aplica por cima do
  preset: vale na próxima rodada. As chaves dos grupos que o preset desliga (`sem`: vida, dano, atração, atributos) e todas as `arcade.*` na
  **Física pura** vêm em `desligados` no estado e o slider fica travado, "não existe neste modo". Trocar de preset, ou clicar no Realista de
  novo, volta aos valores dele; o rpm do lançador vale em qualquer preset. O **Salvar** só grava no Arcade (o tuning é do Arcade).
- **Salvar:** a batalha faz o POST em `/__painel/salvar` (o Salvar do F1), uma chave por vez, só das chaves arcade alteradas e nunca
  do `fisica.lancadorRpm`. Chave sem linha em `data/tuning/` volta recusada, com o motivo na janela.
- **Sliders:** toda chave do bloco `arcade` do catálogo (`listarParametros`) com faixa ajustável, que já inclui `fisica.lancadorRpm`.
  A faixa, o valor e a unidade saem de lá, e a conversão é a do F1 (`controleDe`). Chave nova aparece sozinha.
- **Textos:** `textos.ts` guarda o nome, o hover de cada chave e as dicas dos botões. Chave sem texto mostra o nome da chave e
  "sem descrição ainda".
- **Cartões:** os beys de `data/beys/`, agrupados pelo campo `tipo` (oficial, pela Beywiki). A foto é renderizada uma vez de
  `public/modelos/<id>.glb` (`src/tools/visao/fotos-beys.ts`: um renderer offscreen, guardado como dataURL). Sem o `.glb`
  (`npm run pipeline:modelos`), o cartão fica com uma silhueta.

## Arquivos

| Arquivo | O que faz |
|---|---|
| `index.html`, `main.ts` | a página e a ligação de tudo |
| `protocolo.ts` | mensagens do canal (puro) |
| `modelo.ts` | sliders a partir do catálogo, conversão humano ↔ SI, grupos por tipo (puro) |
| `textos.ts`, `textos-novos.ts` | nomes e hovers (puro); `curtaDe` é a linha curta sob o nome. Todo item visível precisa de texto aqui (o teste `painel-j-limpeza` confere); o F1 usa os mesmos nomes |
| `sensacoes.ts`, `cartoes-sensacao.ts` | as 5 sensações prontas (valores reais das chaves; as 4 mini-barras saem deles) e os cartões |
| `controles-nomeados.ts` | **o mapa controle → chaves**, posições nomeadas e a interpolação entre elas (as regras de dano vão mudar: é aqui que se mexe) |
| `estimativas.ts`, `ajuste-fino.ts` | o valor em unidade de jogo, as estimativas (marcadas) e o DOM do Ajuste fino |
| `categorias.ts`, `avancado.ts`, `linha-slider.ts` | o Avançado (recolhido): lista curada de ajustes extras em grupos (`GRUPOS_AVANCADO`; o resto do catálogo fica só no F1), e a linha de slider que ele divide com os números do Em teste |
| `em-teste.ts`, `em-teste-ui.ts` | **a lista da seção Em teste** (uma linha por novidade atrás de toggle) e o DOM dos interruptores |
| `estado-janela.ts` | o estado da janela como dado: toda ação vira uma lista de mensagens do canal |
| `cartoes.ts`, `dica.ts`, `dom.ts`, `painel.css` | cartões dos beys, balão do hover, ajudantes de DOM, estilos |

**Em teste** (claude---(painel-b)): um interruptor por novidade que a regra do dono manda deixar desligada (golpes, CPU, folga, atributos pelo tipo; o eixo firme e a firmeza saíram em j-ajustes: são do Ajuste fino). As `controles.*` não são do
arcade: o canal as guarda num mapa próprio (`golpes()`, que `main.ts` passa ao `novaRodada` no lugar de `ui.golpes()`), por cima dos interruptores do painel F da batalha (tecla F, `visao/golpes-em-teste.ts`):
vale o que foi mexido por último (a janela perde a vez se o F mudou depois dela). Valem na próxima rodada, são travadas fora do Arcade (`desligados`) e o Salvar não as grava (`naoSalva`, `modelo.ts`):
virar padrão é decisão do dono (`data/tuning/controles.ts`). Novidade nova: uma linha em `EM_TESTE`. Teste: `tests/tools/painel-b.test.ts`.

O `three` não entra nesta pasta (o bloco `tools` não tem pacote de navegador). A foto mora em `src/tools/visao/fotos-beys.ts`.
Testes: `tests/tools/painel-arcade.test.ts` (protocolo, sliders, textos, grupos), `tests/tools/canal-arcade.test.ts` (o lado da batalha) e
`tests/tools/preset-realista.test.ts` (o preset contra o git `f80447b`, o canal, a guarda e o replay). <!-- claude---(preset-realista) -->
