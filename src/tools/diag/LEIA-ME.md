<!-- claude---(diag-rf) -->
<!-- claude---(leia-mes) -->
# diag
Scripts de diagnóstico: cada um roda com `node src/tools/diag/<arquivo>.ts` (o único com `npm run` é `vfx:impactos`). Nenhum muda o sim nem
`data/`: usam clone, sombra ou variante só em memória. Fronteira: `tools` (importam tudo de `src/`). Não há botão de física aqui; os botões
dos scripts são as opções de linha de comando, no cabeçalho de cada arquivo.

Diagnóstico tick a tick de um bey sozinho no BB-10, sem mexer no sim: `node src/tools/diag/diag-rf.ts <bey> [--semente 1]
[--de 1] [--ate 2] [--serie 20] [--subjanela 500] [--sem-crista] [--centro15]`.
`rastro.ts` roda o MESMO `resolverContatos` num clone espião do corpo (5 escritas por contato por passada) e confere bit a bit
com o passo real; `corrida.ts` confere o hash contra o `rodarSolo`. `resumo.ts`, `regioes.ts` e `direcao.ts` fazem as contas.
`--sem-crista` é contrafactual só em memória (o dado não muda). Corridas curtas (até ~12 s simulados) rodam direto; não é medida pesada.

<!-- claude---(diag-saida) -->
## saida/ (ferramentas da trilha `diag-saida`, copiadas na Tarefa 1 do plano v1)
Diagnóstico das saídas e dos ring-outs: `node src/tools/diag/saida/saida.ts solo <bey> <sementes> [--teto 30]` ou
`duelo <a> <b> <semente>`. `rastro.ts` roda uma sombra do laço de impulsos (`sombra-impulsos.ts`) e confere com o passo
real (a linha "divergências sombra × real" tem que dar 0; se não der, a sombra ficou velha em relação a `impulsos.ts`).
`crista-salto.ts`, `nocautes.ts`, `duelos.ts` e `varredura.ts` usam as variantes contrafactuais de `variantes.ts` (só em
memória). Pasta própria porque o `rastro.ts` daqui é outro que o da `diag-rf` acima. `baumgarte.ts`, `beys.ts`, `normais.ts`, `perfil.ts`,
`contorno.ts` e `disco-borda.ts` respondem uma pergunta cada (cabeçalho de cada um); `fila-diag.ts` pega o cadeado da fila comum.
**Atenção, a sombra está velha:** no commit `5c540e8`, `node src/tools/diag/saida/saida.ts solo storm-pegasus-105rf 1 --teto 1` dá
"divergências sombra × real: 551" em 2000 ticks. O passo real usa `resolverManifold` por padrão (manifold e bloco ligados), e `sombra-impulsos.ts` imita o laço de `impulsos.ts` sem importar
`atrito-bloco.ts`, `preparar.ts`, `restituir.ts` nem `bloco.ts`. A causa da divergência não foi isolada. Até ser atualizada, o `ΔE` e o Baumgarte que ela imprime
não valem como medida do passo real (medido numa árvore com só `.md` alterados).

<!-- claude---(trig) -->
## trig-* (trilha `trig`, Tarefa 10a)
- `node src/tools/diag/trig-args.ts`: o |arg| máximo e o mínimo não nulo de cada chamada transcendental por
  `arquivo:linha`, nos replays de `tests/replays/` (com o `sem-manifold`) e num duelo extra de 30 s. O gancho
  `trig-args-gancho.ts` (`module.register`) troca as chamadas do sim, core e content pela sonda só em memória; os hashes
  são conferidos contra os JSON (a sonda tem de ser transparente).
- `node src/tools/diag/trig-comparar.ts`: o módulo `src/core/trig` contra o `Math`, o `trig-poli` e o Box2D
  `b2ComputeCosSin`, com o erro verdadeiro medido pela referência exata em BigInt (`trig-referencia.ts`) e a identidade
  sen² + cos² − 1.
- As duas começam pelo carimbo do commit e pegam o cadeado da fila comum (`trig-medida.ts`).

<!-- claude---(leia-mes) -->
## Outros scripts
- `causas.ts`, `regioes.ts`, `direcao.ts`, `variante.ts`: apoio do `diag-rf` (testes de causa sobre ticks já rastreados; orçamento de impulso por região do BB-10; direções no referencial do mundo; variantes `sem-crista` e `ressalto` do BB-10).
- `parede-campo.ts`: a medida que decidiu a parede analítica do laboratório (contato da roda no campo de altura contra o cone exato, parede de 80 a 89°).
- `impactos-vfx.ts` e `percentis.ts`: os percentis de 40 duelos que fixam `data/vfx/impactos.ts` (`npm run medir -- --teto-min 5 vfx:impactos`).
- `f2b/`: medidas do contato macio (`divisao.ts`, `quique.ts`, `zeta-restituicao.ts`; `ligar-macio.ts` liga o macio na cena de teste, porque o dado vem desligado).
- <!-- claude---(arcade-feel) --> `arcade-feel/inclinacao.ts [--sementes 3] [--modos fisica,arcade,lanc0] [--so solo|pares] [--firmeza F] [--tracao T] [--por-bey]`:
  ângulo do eixo e do L com a vertical, nutação, |giro| e velocidade horizontal dos 10 beys sozinhos e de 4 pares no BB-10, aos 0,5 / 1 / 2 / 5 / 10 s
  (p50/p90), e a velocidade horizontal média em 0–3 s e 3–10 s. Modos: física pura, camada arcade da batalha, ou lançado em pé (`lanc0`). Pega o cadeado da fila.
- <!-- claude---(vfx-desempenho) --> `quadros/quadros.ts`: tempo de quadro da tela de batalha num Chromium headless com a GPU de verdade
  (CDP; suba antes `npx vite --port 5181 --strictPort`). Por passo (teclas V/Q/dígito + Shift+R): intervalos p50/p95/p99/máx, quadros
  com vsync perdido (> 1,5× a mediana), JS do laço por quadro, long tasks, partículas e as travas (> 50 ms) desde a carga. `--frio` sem
  cache de shader; `--patch gpu.js` mede a GPU (timer query); `--patch-cedo compila.js` lista programa de shader novo por quadro;
  `--perfil x.cpuprofile --passo-perfil N` (−1 = desde a carga). Pega o cadeado da fila. Depois de editar `src/tools/visao`, reinicie o
  vite antes dos patches: com o `?t=` do HMR o `import()` do patch pega outra instância do módulo e não mede nada.
- <!-- claude---(vfx-opus) --> `impactos-arcade.ts` (`npm run medir -- vfx:impactos-arcade [--de N --pares 2 --sementes 6 --saida lote.json]`):
  a distribuição dos choques na batalha COM a camada arcade, pelo `novaRodada`/`avancar` da visão; um registro por choque (impulso livre e com teto)
  para juntar os lotes e fundir as rajadas. `folhas/`: Edge headless por CDP (`cdp.ts`; o Chromium do Playwright falha aqui), `capturar.ts` salva as
  folhas da demo das direções de VFX e `custo.ts` mede a GPU de cada direção (pega o cadeado da fila). Suba antes `npx vite --port 5182 --strictPort`.
- <!-- claude---(impacto-arena) --> `impacto/`: `capturar.ts` grava quadros da batalha de verdade (glb, sim, look de impacto) num relógio virtual
  (rAF e `performance.now` trocados: 60 fps exatos, quadro a quadro) e esconde os marcadores de contato; `custo.ts` mede a GPU do `Vfx.render`
  alternando look antigo × impacto × impacto com impactos de teste, pela fila. Vite em `--port 5191 --strictPort`; Edge com perfil próprio
  (`edge-impacto`: `folhas/cdp.ts` ganhou o parâmetro `perfil` e só fecha o Edge headless daquele perfil).


<!-- claude---(controles-manuais) -->
## investida-medida.ts
Medida leve da Investida em fases: `node src/tools/diag/investida-medida.ts [--sementes 16] [--segundos 30] [--rival rock-leone-145wb] [--modo bot|sem] [--ajuste investida.impulso=0.5,...]`.
Um bot do 1P (Storm Pegasus 105RF) investe quando a barra enche e o rival está no alcance; `--modo sem` é a mesma partida sem golpes. Imprime o J do choque na estocada
(`impulso` com o teto de força do choque arcade e `impulsoLivre` sem ele), a aproximação na linha dos centros, a perda de giro do rival nos 0,1 s seguintes, quantas investidas
acertam e a duração da partida. ~7 s por 2 duelos.
- <!-- claude---(giro-ldrago) --> `giro-canais/` (`npm run medir -- diag:giro-canais -- --beys a,b --sementes 10 --segundos 8 [--metal]`): perda de giro de um bey SOZINHO no BB-10, em física pura e no Arcade, por canal (ponta, contorno no piso e no talude por material, ar, eixo, resíduo; a soma fecha em inicial − final). Usa o observador do giro com o contato que ele agora entrega (`ContatoGiro.k`, só leitura). Resultado do L-Drago: `docs/agentes/nuvem/giro-ldrago-resultado.md`.
- <!-- claude---(diag-fins) --> `fins/` (`npm run medir -- diag:fins -- --estadio lab-padrao --confrontos 0-3 --sementes 50`, depois `npm run diag:fins:relatorio`):
  por que cada partida acaba e de onde vem a perda de giro, nos 4 beys de referência (10 confrontos, lados alternados, `lab-padrao` e `bb10`), no preset Arcade
  de hoje (`--fisica`: sem arcade, para comparar). Usa o observador do giro do sim (só lê). Cada comando cabe em 600 s: rode em fatias (`--confrontos a-b`,
  `--de S --sementes N`); as fatias vão para `D:\beyblade\renders\diag-fins\partes\` com o carimbo do commit, e `juntar.ts` recusa fatias de commits
  diferentes. Saída: `relatorio.md` (tabelas) e `dados.json`. Spec: `docs/superpowers/specs/2026-10-04-gameplay-v2-design.md` §3.1.

<!-- claude---(ganho-giro) -->
## ganho-giro/ (trilha `ganho-giro`)
`node src/tools/diag/ganho-giro/energia.ts <vermelho> <azul> <semente> [--tuning k=v,...] [--rpm 4750] [--pontos] [--sem-devolucao] [--varrer N]`:
roda a rodada da batalha arcade (`novaRodada`) e, por sequência de contato bey × bey, separa a variação da energia (translação + rotação) em
solver puro, devolução do giro da batida, devolução da ponta e dano extra (`--varrer N` conta, em N sementes, os choques em que a energia subiu e
o mecanismo: a = sinais mistos no mesmo corpo, b = transferência entre giros opostos, c = os dois só perdem giro). Só lê (ObservadorGiro). Leve.
- <!-- claude---(fidelidade-decisoes) --> `fidelidade-decisoes/`: causas dos comportamentos de fidelidade que falham (resultado em `docs/agentes/nuvem/fidelidade-decisoes-resultado.md`), tudo em memória e com carimbo.
  `roda-altura.ts` e `roda-choque.ts` (15), `ponta-es.ts` (16), `rf-centro.ts` e `saida-rf.ts` (1, 11, 18), `choque-coice.ts` (5), `borracha-giro.ts` (2, `--macio`),
  `recupera.ts` (12, `--plano --rg K --mu K`), `fim-de-vida.ts` (7), `duelo-duracao.ts` (22, 23; `--mm-atrito`, `--sem-atrito-bey-bey`). Cada cabeçalho tem o uso.
- <!-- claude---(tigela-lisa) --> `tigela-lisa/medir.ts <saida.json> [sementes=5] [estadios=bb10,bb10-liso]` e `resumo.ts <saida.json>`: BB-10 × BB-10 tigela lisa, 4 pares × sementes, física pura e Arcade (duração, fins, saídas, salto da normal sob o bey na tigela fora da crista); `npm run diag:tigela-lisa`. Medida leve (80 duelos em ~20 s); resultado em `docs/agentes/nuvem/tigela-lisa-resultado.md`.

<!-- claude---(g4-defesa) -->
## g4-defesa/ (trilha `g4-defesa`)
Por que a defesa vence a stamina na tela? `npm run medir -- --teto-min 10 diag:g4-defesa -- --variantes base,e3,... --pares L1 --sementes 10 --teto 20 --saida x.json`, depois `node src/tools/diag/g4-defesa/resumo.ts x.json`. `rodada.ts` é a `novaRodada` com um gancho (troca de spec em memória; o piloto confere o hash), `variantes.ts` tem as variantes (cada uma troca UMA coisa), `config.ts` imprime a configuração efetiva e `relogio.ts` diz o que o relógio da rodada daria nos duelos medidos. Custo: ~0,4 s de CPU por segundo simulado (uma rodada de 75 s = 30 s de CPU). Resultado e conclusão: `docs/medidas/g4-defesa.txt`.
