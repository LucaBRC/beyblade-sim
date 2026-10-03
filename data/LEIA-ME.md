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
| `estadios/<id>.ts` | estádio em grade (BB-10): escala, margem de saída, crista, contato do contorno |
| `estadios/lab-<id>.ts` | estádio de laboratório paramétrico (perfil, cristas, parede, aberturas, blocos) |
| `fisica.ts` | restituição, ar (`arFormato`), ângulo de transição da ponta plana, pares de materiais, contato macio |
| `arcade.ts` | os botões de jogo: lançador (giro máximo, força do puxão); força do choque bey × bey e escala do ar, que só a batalha aplica <!-- claude---(arcade-choque) --> |
| `regras.ts` | pontos de ring-out e sleep-out, pontos para vencer |
| `vfx/impactos.ts` | limiares dos níveis de impacto do VFX |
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
3. `tests/content/dados-reais.test.ts` confere a lista exata dos beys (10 em 03-10-2026): acrescente o novo. A visão de batalha e a bancada o acham sozinhas.

**Peça nova:**
1. Um arquivo em `parts/<tipo>/<id>.ts` (massa com fonte; `geometria` aponta para `data/geometria/<id>.gerado.ts`).
   Face sem peso publicado usa 1 g, a regra do dono (03-10-2026: toda Face Bolt tem o mesmo tamanho); a nota de `parts/faces/eagle.ts` é o modelo. <!-- claude---(earth-eagle) -->
2. A malha entra em `FONTES` de `pipeline/fontes.ts`, e `npm run pipeline:geometria` gera `geometria/<id>.gerado.ts` (precisa do acervo em
   `D:\beyblade\acervo`, ou da variável `BEY_ACERVO`).
3. Roda de metal, clear wheel e track pedem também `npm run pipeline:contornos` (`contornos/<id>.gerado.ts`). Sem contorno gerado o `content`
   usa um cilindro com o raio máximo: uma aproximação grossa do contorno.
4. `npm run catalogo`. Três testes fixam a lista de peças e mudam junto: `tests/pipeline/geometrias.test.ts` (`MASSA_G`, a massa real de cada id de `FONTES`),
   `tests/pipeline/contorno.test.ts` (a lista `RODAS`: rodas, clear wheels e tracks) e `tests/content/dados-reais.test.ts` (a lista dos contornos e a dos beys). claude---(earth-eagle) as contagens ficam nas listas dos testes, não aqui. Os de `tests/pipeline/` pulam sem o acervo.

**Ponta de forma nova** (que o sim ainda não conhece): além do arquivo da peça, uma `forma` nova em `FormaPonta` (`src/sim/bey-spec.ts`), no enum de
`src/content/esquemas.ts` e um modelo em `src/sim/tips/` (ver o LEIA-ME de lá). Ponta de forma que já existe (`flat`, `borracha`, `bola`, `afiada`) é só o arquivo.

**Estádio novo em grade:** `estadios/<id>.ts` + o mapa de altura gerado por `npm run pipeline:estadio` (hoje só o `bb_1`/BB-10). **Laboratório novo:**
`estadios/lab-<id>.ts`, copiando o `lab-padrao.ts`; o esquema recusa geometria impossível.
**Atenção, o estádio novo não aparece sozinho em tela:** as ferramentas citam `'bb10'` e `'lab-padrao'` no código (lista com arquivo:linha em `src/sim/LEIA-ME.md`,
"Como estender"). Para ver o novo na batalha, troque o id ou acrescente um ramo em `visao/estadio-visao.ts`.

**Ajustar a física de propósito** (qualquer número que muda o sim): rode `npm run replays:regerar` e commite junto com o dado.
Os `*.gerado.ts` saem do `pipeline/`: não editar à mão.
