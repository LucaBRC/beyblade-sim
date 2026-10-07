# tests
Vitest, espelhando `src/` e `pipeline/`. `npm test` = tsc + vitest + testes pesados (só do Claude principal).
<!-- claude---(slot-teste) -->
**Rodar testes (agente):** `npm run testar -- <arquivos>` (tsc + vitest `--maxWorkers=2` nos arquivos dados; `*.pesado.test.ts` entra pela configuração pesada)
ou `npm run portao -- --rapido`. Os dois pegam 1 slot de teste (no máximo 2 por vez na máquina; depois do slot, RAM livre ≥ 3000 MB; teto de espera de 30 min, que solta tudo, reprova e sai).
**Nunca `npx vitest` nem `npx tsc` direto:** passam por fora da trava; o `maxWorkers` padrão do `vite.config.ts` é 2 (o portão do maestro, com todos os slots, roda com 4).
Opção do vitest só na forma `--opção=valor` (um valor solto vira "arquivo").
<!-- claude---(testes-camadas) -->
**Camada pesada (L2):** arquivo `*.pesado.test.ts` não roda no `vitest run` comum (`vite.config.ts` o exclui); roda por `npm run testes:pesados` (`vite.pesados.config.ts`).
`npm test` e `npm run portao` rodam os dois. Teste só entra aqui se o custo vier da prova (batalha longa, acervo), não de uma fixture cara: nada fica sem dono.
O portão normal só roda a camada pesada se o gatilho pedir (`src/tools/portao/gatilho.ts`): uma regra por pasta mais o **fecho de imports** dos `*.pesado.test.ts` (`fecho.ts`);
`tests/tools/portao-fecho.test.ts` exige que todo arquivo que um pesado importa dispare o gatilho, então um pesado que passa a importar coisa nova quebra esse teste em vez de ser pulado calado.
Os testes de `tests/sim/` com "Portão analítico" comparam a física com fórmulas fechadas: se falharem, pare e investigue; nunca alargue a tolerância.
Testes com dados reais (acervo, `public/modelos`) pulam sozinhos se o recurso não existir, **menos** quando o portão ou o pacote rodam os pesados: eles passam
`PORTAO_EXIGE_ASSETS=1` e a falta de um recurso **exigido** vira falha, com a lista do que falta. Exigido = o que o `app:pacote` exige (`recursosObrigatorios` de
`electron/politica.cjs`: um glb por bey e o manifesto de sons) mais o acervo; o glb de peça (`public/modelos/pecas`, a Oficina tem fallback) continua pulando, com o
motivo impresso. O teste usa `describeAssets`/`itAssets` de `tests/pipeline/exige-assets.ts`, não `skipIf`.
O contrato é provado de ponta a ponta em `tests/pipeline/exige-assets.pesado.test.ts` (vitest filho sobre `exige-assets/contrato.fixture.ts`).
<!-- claude---(pacote-no-portao) -->
O pacote inteiro (um glb válido por bey de `data/beys` e o manifesto de sons) é conferido por `tests/pipeline/pacote-recursos.pesado.test.ts`: com a variável, o glb que falta de
qualquer bey reprova o portão (antes ele só imprimia N-1/N e o `app:pacote` quebrava depois). A prova do vermelho, numa cópia temporária do pacote e nunca no `public/`
real, é `tests/pipeline/pacote-recursos-contrato.pesado.test.ts`.
<!-- claude---(a1-colunas) -->
`tests/arquitetura/colunas.test.ts`: nenhuma linha acima de 160 colunas nos `.ts`/`.cjs`/`.mjs` escritos à mão de `src/`, `tests/`, `data/`, `pipeline/` e
`electron/` (fora: `*.gerado.ts`, `.json`, `.md`, `docs/`, `public/`). Linha que passa só por causa de um literal que não dá para quebrar (string, pedaço de
template, regex, URL de comentário que sozinha já passa de 160) é isenta; dois literais que cabem separados não são. Arquivo travado por hash
(`tests/fidelidade/trava.json`) entra na lista `EXCECOES` do teste, com o motivo. Comentário final de linha vira comentário acima, menos em
`data/tuning/` (o Salvar do painel lê a linha da chave): lá o comentário continua nas linhas seguintes.
`tests/replays/`: hashes de referência; `npm run replays:regerar` só quando a física mudou de propósito.
<!-- claude---(a2-ganchos) -->
`tests/sim/trava-ganchos.test.ts` (+ `.json`): hash de batalhas inteiras (a rodada da tela com cada toggle das regras de jogo, 2 sementes, crista ligada). Os replays de `tests/replays/` cobrem poucos cenários arcade; esta trava pega a troca de ordem de um gancho. **`npm run replays:regerar` NÃO a regrava**: mudou a física de propósito, rode `TRAVA_GERAR=1 npx vitest run tests/sim/trava-ganchos.test.ts` e commite o `.json` junto.
