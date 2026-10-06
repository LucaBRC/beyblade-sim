<!-- claude---(painel) -->
# Painel F1 (parâmetros ao vivo + Salvar)

Na tela de batalha (`npm run dev`, `/src/tools/visao/`), **F1** abre um painel Tweakpane montado de `listarParametros`
(o catálogo, `docs/parametros.md`): uma pasta por bloco, um slider por parâmetro com faixa (em rpm, mm, g ou °, com a
chave, a fonte e a faixa no tooltip) e só leitura para medida única e número cru. `?painel=1` na URL abre já aberto.

## Como funciona

- **Ao vivo = recompilar e relançar.** Mexer num slider só altera o tuning em memória (só a chave mexida; nunca o valor de
  todos os sliders). `R`, `Shift+R` ou `1–4` recompilam o content com ele (`criarContexto` e a malha do estádio) e lançam.
  Não muda nada no meio do tick, então o determinismo e os replays não mudam. O HUD mostra "ALTERADO (NÃO SALVO)".
- **Compilação que falha** (combinação inválida de valores): o que não foi salvo é descartado, o content volta ao tuning de
  disco e o painel mostra o motivo.
- **Salvar** manda cada alteração para `POST /__painel/salvar` (plugin do Vite, só `vite serve`, só localhost, mesma
  origem). O servidor aceita só chave calibrável do catálogo com valor dentro da faixa (sem tolerância) e reescreve **só a
  linha** da chave no arquivo de `data/tuning/` que já a tem (`reescreverTuning`: comentários, `fonte` e CRLF ficam).
  Depois regera `docs/parametros.md` num processo filho (senão `tests/content/catalogo.test.ts` ficaria vermelho).

## Limites (de propósito ou por enquanto)

- **Só chave que já tem arquivo de tuning salva.** Hoje são a crista do BB-10 (`data/tuning/crista-bb10.ts`: `altura`, `flancoDentro`, `flancoFora`) e as
  13 chaves da calibração (`data/tuning/calibracao.ts`; a próxima `npm run calibrar` sobrescreve o que o painel salvar ali). <!-- claude---(docs-divergencias) --> Para qualquer
  outra o Salvar recusa e diz o arquivo que seria (`data/tuning/<bloco>.ts`); crie o arquivo e a chave à mão (número literal,
  uma chave por linha) e ela passa a salvar. O painel nunca cria arquivo.
- **O Salvar grava sem compilar a combinação.** Cada chave é validada sozinha contra a faixa; uma combinação inválida só
  aparece ao relançar. Aperte **R antes de Salvar** para ver se a rodada compila.
- **O comentário ao lado do valor não é atualizado.** A nota "WBO: 2,12 mm" fica junto do valor novo; revise à mão.
- **Janela de 3 s sem recarregar.** O Vite recarregaria a página ao mudar `data/tuning/*` (o glob de `data/` não aceita HMR) e
  você perderia o que ainda não salvou. O plugin segura esse recarregamento por 3 s, só para o arquivo que o próprio Salvar
  escreveu. Edição à mão em `data/` continua recarregando. <!-- claude---(ajustes) --> É o gancho `hotUpdate` (Vite 8, `order: 'post'`):
  invalida os módulos e devolve `[]`; o `handleHotUpdate` antigo não pegava arquivo criado (perfil novo recarregava a página).
- **Mudou faixa ou chave em `data/` (ou criou chave nova de tuning)? Reinicie o vite.** O plugin guarda o catálogo para
  validar (a faixa não muda na sessão); a página também lê o catálogo ao carregar.
- **Combinação inválida na crista:** a compilação recusa subida íngreme demais (ex.: `altura` no máximo com o `flancoDentro` de hoje). O painel descarta, avisa e volta ao tuning de disco.
- **Os números do estádio de laboratório (`estadios.lab-padrao.*`) só valem com o laboratório na tela** (tecla **E**, ou `?estadio=lab`): `montarEstadio` (`visao/estadio-visao.ts`) recompila o lab com o tuning em memória. No modo BB-10 mexer neles não muda nada. Os que os sliders do lab fixam (altura e inclinação da parede, aberturas, blocos, raio do piso, disco, raio da crista; veja `variante` em `visao/lab/painel.ts`) viram faixa de um valor só na variante: mexer neles no F1 faz a compilação falhar (`tuning '…' = x fora da faixa [v, v]`, medido com `parede.altura` = 42 mm contra 45 mm) e o painel descarta; use o slider do lab. Valem no F1 os demais (inclinação e concordância do piso, altura e largura da crista, entalhe, espessura da parede, contato). Faixa sem folga (min = max, como os ângulos fixos do lab) fica só leitura. <!-- claude---(leia-mes) -->
- Medidas únicas, números crus (regras, VFX) e os `*.gerado.ts` ficam só leitura ou fora do painel.

## Faixa do slider, campo numérico e perfil <!-- claude---(configs-livres) -->

- **O slider alcança mais que a faixa medida** (`faixa-ui.ts`, só a interface; `faixa(...)` em `data/` e o carregador não mudam): de `min − 2·(max − min)`
  até `max + 2·(max − min)`, sem passar de 0 quando a faixa medida não tem negativo (massa, atrito, tempo, raio...). Interruptor e seletor (0/1, 0/1/2, 0 a 7,
  família, CPU) ficam na faixa do dado. No bloco `arcade`, o valor único (min = max, as bases e âncoras dos atributos) abre em volta do valor.
- **Campo numérico ao lado do slider** (F1 e J): aceita qualquer valor digitado, até fora do slider; o piso em 0 vale. Fora da faixa medida a linha avisa
  ("fora da faixa medida") e o jogo usa o valor. Isso exige o modo livre do resolver (`permitirForaDaFaixa`, `content/carregar.ts`): a batalha o liga em
  `dadosComSalvos`; testes, replays e `npm run calibrar` seguem estritos (valor fora da faixa lança).
- **Salvar de dev** (`data/tuning/`) continua recusando valor fora da faixa medida (os testes de dados reais o barrariam). No app, o JSON de ajustes aceita e
  `mesclarSalvos` o aplica se couber na faixa editável e a rodada compilar (senão o app abre com os dados de fábrica).
- **Salvar no perfil / Padrão do perfil** (F1 e J): o perfil é o preset da tecla B; guarda no localStorage (no app, em `D:\beyblade\app\dados`), um por
  preset (`beyblade.perfil.<preset>`; o Realista custom segue em `beyblade.preset-realista-custom`). A conta está em `visao/perfil-canal.ts`.

## Arquivos

| Arquivo | O quê |
|---|---|
| `tuning-texto.ts` | texto + chave + valor → texto (puro) |
| `modelo.ts` | catálogo → pastas e controles em unidade humana (puro) |
| `estado.ts` | o que foi mexido e não salvo (puro) |
| `salvar.ts` | valida contra o catálogo e grava em `data/tuning/` |
| `rota-salvar.ts` | manipulador HTTP e códigos (403, 405, 415, 400, 422, 500, 200) |
| `perfis.ts`, `rota-perfil.ts` | <!-- claude---(ajustes) --> perfis da janela F2: `POST /__painel/perfil` (`gravar` ou `ativar`, mesmos códigos, corpo até 64 KB) grava `data/tuning/perfis/<nome>.ts` e `_ativo.ts` (ver `../ajustes/LEIA-ME.md`) |
| `ajustes-salvos.ts`, `cliente-salvar.ts`, `importar-ajustes.ts` | <!-- claude---(salvar-exe) --> app desktop: mescla os salvos (puro), o lado navegador do Salvar e o `npm run ajustes:importar` (ver `electron/LEIA-ME.md`) |
| `faixa-ui.ts` | <!-- claude---(configs-livres) --> a faixa editável, o piso em 0 e a conversão tela → SI (puro) |
| `plugin-vite.ts` | pendura as duas rotas no Vite, segura o HMR, regera o catálogo |
| `../visao/painel.ts` | a interface Tweakpane (navegador) |

Plano: `docs/superpowers/plans/2026-10-02-painel.md`.
