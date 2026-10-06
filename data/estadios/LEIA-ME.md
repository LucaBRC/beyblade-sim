<!-- claude---(arenas-codex) -->
# Estádios

`bb10.ts` usa uma grade gerada. O `lab-padrao.ts` usa o esquema paramétrico:
perfil radial, cristas com entalhes e parede circular com aberturas e blocos.
O Node descobre `data/**/*.ts`; o navegador usa o mesmo padrão via Vite. A rota `lab-*`
preenche `dados.laboratorios` automaticamente, sem lista explícita.

## Arena de laboratório

Só o `lab-padrao` ficou no jogo (pedido do dono, 04-10-2026: "deixa só o padrão"). Os cinco laboratórios de variedade
(`lab-ataque`, `lab-blocos`, `lab-compacta`, `lab-crista-dupla`, `lab-stamina`) foram apagados: nenhuma ferramenta, bancada
ou teste os usava além dos testes de variedade, que saíram junto. Estão no histórico do git (commit anterior a esta trilha).
Valores do padrão, antes de tuning; comprimentos em mm. As referências estão no topo do arquivo.

| Id / arquivo | Nome | Raio do piso | Perfil | Cristas | Parede / saídas / blocos |
|---|---|---|---|---|---|
| `lab-padrao` | Laboratório (padrão) | 300 | Disco, 3° | Um anel, um entalhe | Vertical, 45; 3 × 16°; 6 blocos de 70 |

O piso e as paredes são radiais: não há polígono, bolsão ou mecanismo móvel.

## Estádios de grade do acervo: tamanho e inclinação

`estadio-ikpoo-modular` e `estadio-cardavid3234` vêm do STL do dono em mm reais (Ø interno ~309 e ~324 mm). A pedido dele
("são muito pequenos", "mais inclinados"), cada um tem dois fatores no contrato do estádio:
`escala` (igual em x, z e altura: o diâmetro) e `escalaAltura` (opcional, adimensional, padrão 1: multiplica só as alturas,
depois da `escala`: a rampa). A margem de fora e o raio de fora crescem com a `escala`. Medido no mapa compilado
(`node src/tools/diag/rampa-estadios.ts`; duelos: `node src/tools/diag/duelos-estadios.ts`):

| Estádio | escala | escalaAltura | Ø interno | rampa do piso (centro → degrau) |
|---|---|---|---|---|
| ikpoo | 1 → 1,85 | 1 → 1,8 | 308 → 571 mm | 6,2° → 11,1° |
| cardavid | 1 → 1,8 | 1 → 1,25 | 324 → 583 mm | 12,0° → 14,9° |

A parede e o degrau sobem junto com o fator vertical (a parede do ikpoo fica com ~130 mm acima do patamar).

## Materiais e limite externo

Os estádios de laboratório importam o mesmo `plastico`, exportado por `lab-padrao.ts`, para piso e parede.
Essa reutilização preserva os valores do laboratório original e seu replay. Um módulo auxiliar `.ts`
nesta pasta também seria descoberto e exigiria uma nova exceção no carregador; por isso o objeto
compartilhado permanece no módulo de estádio existente.

O limite `arena.raioFora` cobre o topo do segmento mais alto (inclusive bloco):
`raioPiso + alturaMaxima * cos(inclinacao) / sen(inclinacao) + espessura`.
Para a parede vertical, é apenas `raioPiso + espessura`.

Para criar outra arena, use `estadioLab`, faixas com fonte e um id igual ao nome do arquivo.
Rode os testes de conteúdo e regenere o catálogo.

<!-- claude---(estadio-arena) -->
## Arena (beyblade-arena)

`arena.ts` usa uma grade analítica gerada por `pipeline/gerar-arena.ts` (`pipeline/alturas-arena.ts`: tigela parabólica
de 33 mm, crista gaussiana de 2,5 mm em 178 mm, parede de 217 mm com 4 bolsos de ±0,15 rad e soleira de 5 mm na boca (`BOLSOS_ARENA`); 1 u do arena = 217 mm).
Ligação, bolsos e limiar: `docs/agentes/estadio-arena-ligacao.md`.

<!-- claude---(tigela-lisa) -->
## BB-10 tigela lisa (`bb10-liso`)

Opção de teste (tecla E, como o `bb10-sem-bacia`; o padrão do jogo continua o BB-10): o mesmo BB-10 (bacia, Tornado Ridge, paredes,
saídas, contato; tuning espelhado em `data/tuning/bb10-liso.ts`) com a tigela trocada pelo perfil radial C2 (z'' linear por partes,
plano até 90 mm, ajustado nos 5 anéis do dump por NNLS) no mapa `bb10-liso.alturas.gerado.ts`, de 2 µm. Gerador:
`npm run pipeline:liso` (parte do mapa do BB-10 e da tabela dos anéis, sem acervo). Medida e perguntas ao dono:
`docs/agentes/nuvem/tigela-lisa-resultado.md`.

<!-- claude---(leva-estadios-dump) -->
## Estádios do dump do 3DS (`dump-bb2` … `dump-bb6`)

Do `dump-3ds/obj/stadium` (bb_2 a bb_6), no mesmo caminho do BB-10: `pipeline/estadios-dump.ts` (quais malhas entram) e
`pipeline/gerar-dump.ts` (`npm run pipeline:estadio`). Escala 1,0, a do `bb10` (o dump está em mm reais). Contato plástico do
`bb10` sem o atrito calibrado dele; sem crista nem bacia (o mapa do dump não traz). Medido no mapa compilado:

| Id | Ø tigela | Ø interno / externo da parede | raio de fora | centro → lábio | saídas medidas |
|---|---|---|---|---|---|
| `dump-bb2` | 330 mm | 329,9 / 357,1 mm | 185,0 mm | 1,07 → 46,4 mm | 3 de 66° (as do BB-10) |
| `dump-bb3` | 330 mm | 329,9 / 357,1 mm | 185,0 mm | 1,07 → 46,4 mm | 0 (a gaiola fecha o anel) |
| `dump-bb4` | 330 mm | 391,5 / 594,5 mm (os bolsos) | 303,6 mm | 16,3 → 51,4 mm | 4 de 44,5° (nos eixos) |
| `dump-bb4-sem-bolsos` | 330 mm | 313,9 / 368,9 mm | 190,8 mm | 16,3 → 51,4 mm | 0 |
| `dump-bb5` | 330 mm | 307,8 / 391,9 mm | 202,4 mm | 16,3 → 51,4 mm | 0 (3 vãos visíveis; o lábio passa de 50% da parede) |
| `dump-bb6` | 330 mm | 316,4 / 450,8 mm | 231,8 mm | 1,2 → 46,5 mm | 0 (sem paredes) |

Os 446, 481, 409 e 493 mm do censo são a caixa da base (hexágono, quadrado com bolsos, redondo, octógono), não o diâmetro de jogo:
todas as tigelas têm Ø 330 mm, como a do bb_1. O mapa é 2,5D (maior y por célula): o bumper suspenso do bb_5 e os bolsos do bb_4 viram
colunas cheias. O flipper do bb_5 entra fixo, na pose da malha (sob o chão: não muda o mapa). `demo1208/stadium.bcres` (convertido em
`dump-3ds/obj/stadium/demo1208`) é duplicata: BB_1 a BB_3 = bb_1 a bb_3 (÷10), BB_4 = bb_4 4,8 mm mais baixo (48 dos 96 vértices da borda de cada bolso, só 4,5 mm) e sem 4 enfeites; não entrou.
Nome real: não achado em fonte aberta (a Beywiki só cita o "Normal Stadium" do jogo); os nomes são descritivos, com "(3DS bb_N)".
