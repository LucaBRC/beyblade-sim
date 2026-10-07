<!-- claude---(leia-mes) -->
# data

Só dados: peças, beys, estádios, física, regras, lançador e limiares do VFX. Nenhuma lógica. É onde o dono mexe para mudar o jogo.
O `content` lê estes arquivos, valida e compila para o `sim`; o `sim` nunca os lê.

## Fronteira

- Importa só `src/content/autoria.ts` (os auxiliares `g`, `mm`, `faixa`, `fonte`…) e `src/content/formatos-gerados.ts` (tipo dos `*.gerado.ts`).
  Nada de lógica nem de `import` de outro bloco: o teste de fronteiras barra o import.
- Todo arquivo tem `export default` e fica numa pasta que o `content` reconhece (`ROTAS` em `src/content/carregar.ts`);
  arquivo fora do lugar vira o erro `arquivo → caminho: arquivo fora do lugar`. O `id` precisa ser igual ao nome do arquivo.

## Onde fica cada coisa

| Pasta ou arquivo | O que tem |
|---|---|
| `beys/<id>.ts` | um bey: `sentido`, `tipo` oficial (`ataque`, `defesa`, `stamina`, `equilibrio`) com `fonteTipo`, as 5 peças por id e `alturaDaRoda` | <!-- claude---(janela-arcade) -->
| `parts/{faces,clear-wheels,metal-wheels,tracks,tips}/<id>.ts` | uma peça: massa (com fonte), `geometria`, e na ponta `forma`, `raio`, `atrito`, `raioGiro`; no track, a `altura` |
| `estadios/<id>.ts` | estádio em grade (BB-10 e do acervo): escala (diâmetro), escalaAltura (só a rampa, opcional), margem de saída, crista, contato do contorno |
| `estadios/lab-<id>.ts` | estádio de laboratório paramétrico (perfil, cristas, parede, aberturas, blocos) |
| `fisica.ts` | restituição, ar (`arFormato`), ângulo de transição da ponta plana, pares de materiais, contato macio |
| `arcade.ts` | os botões de jogo: lançador (giro máximo, força do puxão); força do choque bey × bey e escala do ar, que só a batalha aplica <!-- claude---(arcade-choque) --> |
| `presets-arcade.ts` | os presets da batalha (hoje o **Realista**, o arcade do commit `f80447b`): valores por cima do tuning e os grupos de `arcade.ts` desligados; só a batalha aplica (janela J, tecla B) <!-- claude---(preset-realista) --> |
| `controles.ts` | os golpes manuais do modo Arcade (barra de energia, Investida, Bloqueio, Desvio, CPU), faixa e fonte do beyblade-arena; valores de partida em `tuning/controles.ts`; só a batalha no modo Arcade usa <!-- claude---(controles-manuais) --> |
| `regras.ts` | pontos de ring-out e sleep-out, pontos para vencer |
| `vfx/impactos.ts` | limiares dos níveis de impacto do VFX |
| `_<assunto>.ts` | <!-- claude---(a1-colunas) --> pedaço de um dado que passaria de 200 linhas (`_arcade-*.ts`, `_controles-*.ts`, `_fisica-materiais.ts`): o dado o importa e o carregador o ignora (`PARCIAL_DE_DADO`, `src/content/rotas-dados.ts`); não tem `export default` obrigatório nem rota |
| `tuning/` | calibração (uma chave → um valor); ver `tuning/LEIA-ME.md` |
| `geometria/`, `contornos/`, `estadios/*.alturas.gerado.ts` | **gerados** pelo `pipeline/`: não editar à mão |

## Fonte, faixa e unidade

Todo número físico tem `fonte(tipo, ref, nota?)`. Os tipos: `beywiki`, `fandom`, `worldbeyblade`, `dump-3ds`, `stl`, `literatura`, `wbo`,
`medicao`, `estimativa` e `design` (escolha de jogo, fora da faixa real). Medida única: `g`, `mm`, `num`. Incerto: `faixa(min, max)`,
`faixaMm`, `faixaGraus`, `faixaRpm`. Sempre SI por baixo; os auxiliares convertem. Todo valor estimado precisa ser faixa.
O valor efetivo é o do `tuning/`, se houver, ou o meio da faixa.

**Diferenças minúsculas arredondam para a física do jogo** (regra do dono, 03-10-2026). Excentricidade de décimos de mm,
peça mista que um teste não previa, malha centésimos abaixo de um piso: o bey entra com o valor que o modelo representa.
A exceção vale só para a peça e leva um comentário `aproximação:` com o medido e o arredondado. A regra completa é a 9 de
`docs/agentes/LEIA-ME.md`. <!-- claude---(regra-arredondar) -->

## Os botões

- **Todos os números, com a unidade humana, a faixa e a fonte:** [`docs/parametros.md`](../docs/parametros.md) (gerado; `npm run catalogo`).
- **Mudar um botão de jogo → `data/arcade.ts`** (lançador). Os outros botões de jogo moram onde pertencem e o catálogo os junta na seção
  "Botões de jogo": contato do estádio (`estadios/bb10.ts`), `raioGiro` das pontas (`parts/tips/`), `arFormato` (`fisica.ts`), crista, laboratório.
- **Calibrar** um número dentro da faixa: uma linha em `tuning/`, sem mexer na faixa nem na fonte.
- **Ligar o contato macio:** `fisica.ts` → `contatoMacio.ligado` (hoje `false`; veja `src/sim/LEIA-ME.md`).
- Dado sem fonte, campo desconhecido e peça que não existe são erro de carga, com `arquivo → campo`. Tuning fora da faixa é erro na compilação.

## Como estender

**Bey novo** (com peças que já existem):
1. Um arquivo em `beys/<id>.ts`, copiando um existente: `id` igual ao nome, as 5 peças (`face`, `clearWheel`, `metalWheel`, `track`, `tip`) por id, `alturaDaRoda` e o `tipo` com a fonte (a página da Beywiki, `beyblade.fandom.com`). <!-- claude---(janela-arcade) -->
2. `npm run catalogo` (a `alturaDaRoda` entra no catálogo e o teste `tests/content/catalogo.test.ts` falha sem isso).
3. `tests/content/dados-reais.test.ts` confere a lista exata dos beys (11 em 03-10-2026, com o Big Bang Pegasis F:D; claude---(sistema-4d)): acrescente o novo. A visão de batalha e a bancada o acham sozinhas.

**Peça nova:**
1. Um arquivo em `parts/<tipo>/<id>.ts` (massa com fonte; `geometria` aponta para `data/geometria/<id>.gerado.ts`).
   Face sem peso publicado usa 1 g, a regra do dono (03-10-2026: toda Face Bolt tem o mesmo tamanho); a nota de `parts/faces/eagle.ts` é o modelo. <!-- claude---(earth-eagle) -->
2. A malha entra em `FONTES` de `pipeline/fontes.ts`, e `npm run pipeline:geometria` gera `geometria/<id>.gerado.ts` (precisa do acervo em
   `D:\beyblade\acervo`, ou da variável `BEY_ACERVO`).
3. Roda de metal, clear wheel e track pedem também `npm run pipeline:contornos` (`contornos/<id>.gerado.ts`). Sem contorno gerado o `content`
   usa um cilindro com o raio máximo: uma aproximação grossa do contorno.
4. `npm run catalogo`. Três testes fixam a lista de peças e mudam junto: `tests/pipeline/geometrias.test.ts` (`MASSA_G`, a massa real de cada id de `FONTES`),
   `tests/pipeline/contorno.test.ts` (a lista `RODAS`: rodas, clear wheels e tracks) e `tests/content/dados-reais.test.ts` (a lista dos contornos e a dos beys). claude---(earth-eagle) as contagens ficam nas listas dos testes, não aqui. Os de `tests/pipeline/` pulam sem o acervo.

<!-- claude---(material-peca) -->
**Material de uma peça que não é o do encaixe:** a roda de metal e a clear wheel aceitam `material?: 'metal' | 'plastico' | 'borracha'`.
Sem o campo, o contorno usa o do encaixe (metal na roda de metal, plástico na clear wheel). Com ele, o material da peça inteira manda no
contorno daquela peça (a borracha medida do `*.gerado.ts` continua `borracha` nos ângulos dela). Use quando o encaixe engana: Wheels de
plástico no encaixe de metal (Clay, Mad) ou a roda de metal no encaixe de cima (Chromium Up Mode das Synchrome). O campo é string, não
número: não entra no catálogo (`npm run catalogo` não muda). A fonte do material vai no comentário da peça.

<!-- claude---(sistema-4d) -->
**Fundo 4D** (X:D, F:D: ponta e track numa peça só): a ponta ganha `fundo4d: { contornoAcimaDe }` e o bey fica **sem `track`** em `pecas`.
A pilha não tem track (a ponta fica com o fundo em 0 e a roda no `alturaDaRoda`, que é o hR em que a roda encosta no fundo: folga 0
pela pilha, como o track encosta na roda). O contorno de colisão do fundo entra só acima de `contornoAcimaDe` (abaixo é a ponta, que toca pelo
modelo de `src/sim/tips/`). Na `pipeline/fontes.ts`, a fonte leva `fundo4d: true` para o `pipeline:contornos` gerar o contorno dela.
Bey sem track com ponta comum, ou fundo 4D com track, é erro de carga em `pecas.track`. Bey 4D hoje: o Big Bang Pegasis F:D (o F:D não tem malha
no dump: é a do X:D escalada para a medida da Beywiki, `escalarPara` em `pipeline/fontes.ts`). As rodas 4D do dump (MW_Diablo, MW_Cosmic_m) têm
~36% a menos de volume que o zamak pede; a Cosmic passou pela regra 9 (exceção de densidade só dela em `tests/pipeline/geometrias.test.ts`, a forma
bate com as outras rodas). claude---(integra-stl) O Diablo Nemesis X:D e o L-Drago Destroy F:S vêm dos STL do dono (`pipeline/fontes-modelagem.ts`),
com o hR da montagem: a folga 0 com o fundo 4D não serve, porque o cubo do fundo entra no core e as malhas se sobrepõem no encaixe.

<!-- claude---(sistema-4d) -->
**Troca de ponta pelo giro** (F:D): na ponta, `troca: { abaixoDe: faixaRpm(...), ponta: { forma, raio, atrito, raioGiro } }`; abaixo do limiar
(|giro|) o contato é o da `ponta` de dentro, que pode ter a sua própria `troca` (cadeia; cada limiar menor que o de cima). Massa, malha e `l` são os da peça.
Chaves de tuning: `tips.<id>.troca.abaixoDe` e `tips.<id>.troca.ponta.<campo>`. Sem número publicado para o limiar, a faixa é `design`.

**Modos** (4D e dual-spin, escolhidos antes do lançamento): no bey, `modos: [{ id, nome, ponta?, sentido?, frameLivre? }]`, o primeiro é o padrão.
`ponta` é uma das `variantes` da peça ponta (`variantes: { <nome>: { forma, raio, atrito, raioGiro, troca? } }`, chaves `tips.<id>.variantes.<nome>.<campo>`);
`sentido` troca o lado (dual-spin); `frameLivre` (faixa `design`, chave `<bey>.modos.<id>.frameLivre`) escala o atrito dos choques no metal do bey
(frame que gira solto). O mundo recebe a spec compilada no modo (`compilarBey(id, dados, modo)`), o replay guarda `modos`, e a visão cicla com **K**.
A inversão do frame (outra malha) não existe: as rodas 4D do dump são uma malha só. claude---(integra-stl) Com o frame numa peça à parte (L-Drago Destroy), `giroDaRoda: graus(...)` no modo gira o contorno da roda no eixo (múltiplo de 360/128°; chave `<bey>.modos.<id>.giroDaRoda`); massa e inércia não mudam.

<!-- claude---(integra-stl) -->
**Roda 4D em duas peças** (L-Drago Destroy F:S, sem Energy Ring): o frame (metal) é a `metalWheel` e o core (PC + borracha) é a `clearWheel`, para o contorno ter o material de cada um. O core fica sob o frame, encaixado (as malhas se sobrepõem no encaixe, e o assento erraria): `clearWheelSobARoda: mm(...)` no bey dá a distância do fundo do core ao fundo da roda, medida na montagem.

**Ponta de forma nova** (que o sim ainda não conhece): além do arquivo da peça, uma `forma` nova em `FormaPonta` (`src/sim/bey-spec.ts`), no enum de
`src/content/esquemas.ts` e um modelo em `src/sim/tips/` (ver o LEIA-ME de lá). Ponta de forma que já existe (`flat`, `borracha`, `bola`, `afiada`) é só o arquivo.

**Estádio novo em grade:** `estadios/<id>.ts` + o mapa de altura gerado por `npm run pipeline:estadio` (hoje só o `bb_1`/BB-10). **Laboratório novo:**
`estadios/lab-<id>.ts`, copiando o `lab-padrao.ts`; o esquema recusa geometria impossível.
**Atenção, o estádio novo não aparece sozinho em tela:** as ferramentas citam `'bb10'` e `'lab-padrao'` no código (lista com arquivo:linha em `src/sim/LEIA-ME.md`,
"Como estender"). Para ver o novo na batalha, troque o id ou acrescente um ramo em `visao/estadio-visao.ts`.

**Ajustar a física de propósito** (qualquer número que muda o sim): rode `npm run replays:regerar` e commite junto com o dado.
Os `*.gerado.ts` saem do `pipeline/`: não editar à mão.
<!-- claude---(leva-dump-combos) -->
**Peça sem bey** (o combo não fecha; vai só para a Oficina): o arquivo da peça é igual e nenhuma lista de ids por leva precisa mudar: `catalogo.test.ts` deriva dos dados quais peças nenhum bey usa (só elas podem ter faixa "sem uso"), e `oficina-pecas.test.ts` exige que toda peça monte algum combo (a que só encaixa com o próprio core entra em `EXCECOES` com o motivo). Ponta sem bey fica com a faixa "sem uso" no catálogo até um bey usá-la.
