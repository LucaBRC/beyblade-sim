<!-- claude---(electron) -->
# App desktop Windows

Esta pasta contém a camada Electron; não altera a física nem os dados do simulador.
Electron-builder foi escolhido pelo alvo portátil Windows (um `.exe`, sem instalação).

## Comandos nesta worktree

```powershell
npm ci
npm run build
npm run app
npm run app:pacote
npm run app:prova
npm run portao
```

- `build`: valida recursos, roda TypeScript, compila as seis páginas e copia os replays.
- `app`: refaz o build e abre a batalha no Electron de desenvolvimento; Alt mostra
  o menu com Batalha, Determinismo e DevTools. Não há servidor nem HMR.
- `app:pacote`: refaz o build e gera `D:\beyblade\app\Beyblade-Simulador-0.1.0-portatil.exe` (x64)
  e `Abrir-Beyblade.cmd` para abrir por duplo clique com extração temporária no D:.
- `app:prova`: calcula os hashes reais no Node, abre o portátil com `--prova`, testa e fecha.
  Grava `prova-exe.png`, `prova.json`, `prova-console.log` e `hashes-node.json` em `D:\beyblade\app\`.

## Recursos e caches

`public/modelos/` e `public/sfx/` são gerados e não versionados. Nesta trilha vieram de
`D:\beyblade\sim\public\` por cópia, sem alterar o master. Um checkout sem os recursos
deve copiá-los do acervo/build existente ou rodar os pipelines correspondentes.
O build falha se faltar um modelo de `data/beys`, um som obrigatório ou um WAV do manifesto;
também verifica o cabeçalho GLB/WAV e repete a validação em `dist/`.

`.npmrc` fixa o cache npm no D:. Os comandos e o postinstall fixam:

```text
ELECTRON_CACHE=D:\beyblade\cache\electron
electron_config_cache=D:\beyblade\cache\electron
ELECTRON_BUILDER_CACHE=D:\beyblade\cache\electron-builder
npm_config_cache=D:\beyblade\cache\npm
TEMP=TMP=D:\beyblade\cache\temp
```

O instalador atual do Electron usa `electron_config_cache`; o builder também recebe
`electronDownload.cache` explicitamente. Os dados do Chromium ficam em `D:\beyblade\app\dados`.
O portátil extrai o runtime no TEMP do Windows a cada abertura. Se C: estiver cheio,
abra `Abrir-Beyblade.cmd` (a prova também configura TEMP/TMP no D:), ou use diretamente
`D:\beyblade\app\win-unpacked\Beyblade Simulador.exe`.
A janela é apresentada e recebe foco explicitamente após a carga, inclusive quando
o launcher portátil inicia o processo com uma indicação de janela oculta.

## Segurança e ajustes

`app://beyblade` é protocolo local padrão e seguro. O handler só lê arquivos em `dist/`.
Diretórios com barra final e diretórios sem extensão servem seu `index.html` com MIME HTML.
Batalha e arcade usam a mesma origem/sessão para o BroadcastChannel. `window.open`
só permite páginas conhecidas e cria BrowserWindow com isolamento de contexto, sandbox
e Node desligado. A CSP e o filtro de requisições bloqueiam rede, inclusive localhost;
permissões, webviews e downloads são recusados. Não há preload ou IPC exposto.

Salvar ajustes está desligado: a rota responde HTTP 501 com explicação e não grava nada.
Sliders, relançamento e física pura continuam funcionando durante a sessão.
Para persistir `data/tuning/`, use o painel com `npm run dev` (fluxo Vite já existente).

## Prova reproduzível

O modo `--prova` não muda a montagem física. Usa HUD e recursos do renderer, captura
a batalha, decodifica os sons no Chromium, abre o arcade pela tecla J e testa alteração
da rodada pelo canal real. Confere isolamento, recusa rede e janela remota, e abre
a página de determinismo. Essa página expõe os hashes calculados em atributos DOM;
o teste compara todos com uma execução nova de `rodarReplay` no Node, além das referências.
O processo fecha sozinho e falha se a prova ultrapassar cinco minutos.
Antes de abrir o determinismo, a prova espera o evento nativo `closed` do arcade;
isso evita abortar a próxima navegação enquanto o renderer anterior está fechando.

## Limitações

- Windows x64; executável sem assinatura/certificado e com ícone padrão Electron.
- Sem persistência dos ajustes no app e sem HMR no desenvolvimento.
- O Vite avisa sobre o tamanho do módulo de dados/compilação; não impede o build.
- As dependências de empacotamento apresentam oito alertas altos de auditoria npm;
  `npm audit --omit=dev` não aponta vulnerabilidades de produção.
  Pacotes apontados por `npm audit`: `@electron/get` (cópia transitiva do builder),
  `app-builder-lib`, `cacheable-request`, `dmg-builder`, `electron-builder`,
  `electron-builder-squirrel-windows`, `got` e `http-cache-semantics`.
  Não foi executado `audit fix --force`; os alertas incluem propagação de dependências.
- `package-lock.json` é gerado pelo npm e excede 200 linhas; código escrito nesta trilha
  respeita o teto e contém a marca `claude---(electron)`.
- O Vitest usa quatro workers para não saturar os hooks de carregamento de dados;
  tolerâncias, timeouts e referências dos testes continuam iguais.

## Ajustes salvos no app <!-- claude---(salvar-exe) -->

O Salvar do F1 (e da janela J) no app grava em `D:\beyblade\app\dados\ajustes-salvos.json` (`ajustes.cjs`), fora do
pacote: sobrevive a recompilar o exe. Formato `{ versao, gravadoEm, valores: { chave: número } }`.

- Rotas (só `app://beyblade`; `Origin` de fora dá 403): `POST /__painel/salvar` `{chave, valor}`, `GET /__painel/salvos`,
  `POST /__painel/salvos/limpar`. O main só valida forma (chave de nome simples, número finito); o catálogo e a faixa
  conferem ao abrir (`src/tools/painel/ajustes-salvos.ts`): chave que sumiu ou fora da faixa é ignorada com `console.warn`.
- Ao abrir, `main.ts` da visão faz `dadosComSalvos` antes da 1ª rodada (`cliente-salvar.ts`). No dev (Vite) e em `?replay=`
  nada muda (replay confere hash com `data/`).
- F1 no app tem o botão **Voltar ao padrão do jogo** (pede confirmação, apaga o arquivo, recarrega).
- `npm run ajustes:importar [arquivo]` leva os salvos para `data/tuning/` pelo `salvarTuning` (o mesmo do plugin do Vite),
  regera `docs/parametros.md` e imprime o que mudou. Não faz commit nem apaga o JSON do app.
- A prova (`app:prova`) testa a rota só com pedido inválido (422): nunca grava no arquivo real.
- `app:pacote` gera só `win-unpacked` (target `dir`); o `-portatil.exe` antigo de 03/10 não é refeito.

## Combos da Oficina <!-- claude---(oficina-tela) -->

A Oficina grava os combos em `D:\beyblade\app\dados\combos-salvos.json` (`combos.cjs`), ao lado dos ajustes. Formato
`{ versao, gravadoEm, combos: [{ id: 'combo-<nome normalizado>', nome, pecas, criadoEm }] }`, gravação atômica (tmp + rename);
arquivo quebrado vira `.invalido` na próxima gravação. Rotas (só `app://beyblade`): `GET /__oficina/combos`,
`POST /__oficina/combos/salvar` `{nome, pecas}`, `.../renomear` `{id, nome}`, `.../apagar` `{id}`. No `vite serve` o plugin
`src/tools/oficina/plugin-combos.ts` usa este mesmo `combos.cjs` (injetado pelo `vite.config.ts`) e o mesmo arquivo: um combo
salvo no dev aparece no app e vice-versa. `BEYBLADE_COMBOS` troca o caminho no dev (teste e captura).
