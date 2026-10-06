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

<!-- claude---(leva-estadios-outros) -->
## Estádios do DS, do Thingiverse e do Tinkercad (leva 9)

`pipeline/estadios-outros.ts` (conversão), `pipeline/estadios-outros-lista.ts` (fonte, unidade e eixo de cada um) e `pipeline/gerar-outros.ts`
(`npm run pipeline:estadio`). **O fator de unidade mora no pipeline**: o mapa sai em mm reais e o `escala` do dado fica 1,0 (ele também multiplica a
margem de fora e a crista). Contato plástico do `bb10`, sem crista nem bacia. Cores na visão: `src/tools/visao/cores-estadio.ts`. Medido no mapa compilado
("lábio" = menor altura nos ângulos a r = interno + 3 mm, a plataforma depois da parede; no `bb10` dá 46,3 mm, o lábio da tabela do dump):

| Id | Fonte | mm por unidade | Ø interno / externo da parede | raio de fora | centro → lábio → topo (fundo) | saídas medidas |
|---|---|---|---|---|---|---|
| `ds-normal` | DS 294093, 3 paredes | 121,6 | 327,7 / 357,3 | 185,0 | 24,2 → 52,7 → 80,4 (28,5) | 0 |
| `ds-gravel` | DS 294096, 3 arcos | 203,4 | 327,8 / 357,0 | 184,9 | 24,8 → 49,5 → 81,0 (24,7) | 0 |
| `ds-ice` | DS 294097, 3 arcos | 128,1 | 328,9 / 378,2 | 195,5 | 26,6 → 57,6 → 100,6 (31,0) | 0 |
| `ds-tournament` | DS 294095, anel e 2 canais | 227,9 | 328,0 / 400,3 | 206,6 | 18,6 → 54,3 → 74,9 (35,7) | 0 |
| `ds-dead-or-alive` | DS 294094, cerca octogonal | 105,2 | 315,1 / 435,1 | 224,0 | 23,5 → 81,4 → 100,6 (57,9; sem plataforma) | 0 |
| `hexagono-fixed` | Thingiverse 3340304 (= 2660890) | 14,47 (10,961 × 1,32) | 329,1 / 400,4 | 206,6 | 13,5 → 50,7 → 86,2 (37,2) | 6 falsas (ver abaixo) |
| `hexagono-flatbottom` | Thingiverse 3340374, mm | 1,32 | 330,3 / 400,2 | 206,5 | 4,7 → 33,3 → 69,0 (28,6) | 6 falsas |
| `pigworthy-centro` | Thingiverse 4150726, disco | 1,813 (projeto) | 170,0 / 326,5 | 169,6 | 11,5 → 17,0 (borda do disco) (5,5) | 0 |
| `caneruyank-octogono` | Thingiverse 4257097 | 0,1316 (palpite) | 322,4 / 402,8 | 207,8 | 19,7 → 42,1 → 67,4 (22,4) | 5 (4 falsas, 1 vão) |
| `burst-custom` | Tinkercad do dono, mm | 1,86 | 276,6 / 334,2 | 173,5 | 2,5 → 15,9 → 33,5 (13,4) | 0 |

- **DS** (rip do Metal Fusion, The Models Resource 294093 a 294097; malhas grosseiras de 655 a 896 triângulos, 2 objetos, sem unidade conhecida): o fator de cada
  fase põe a borda da tigela em Ø 330 mm, como a do `bb10` (mm/unidade = 330 ÷ 2r, r em unidades do jogo). Conferência independente, pelas unidades da malha: a tigela tem
  30 a 37 mm de fundo em 4 das 5 (o BB-10 real tem 3 cm; no mapa, com o desfoque e o limiar, 25 a 36 mm) e a parede 25 a 26 mm acima da borda em 3 (o Ice tem 44).
  0 saídas medidas nas cinco: a plataforma de fora fica a 41% a 87% do topo da parede e o anel de medição não acha vão (o bey sai por cima, como no `dump-bb5`).
  Atrito dos pisos Gravel e Ice: nenhuma fonte (2 buscas); contato plástico do BB-10.
- **Hexágonos**: `BeyStadium.stl` (2660890) é duplicata do `BeyStadium_Fixed.stl` (3340304; Δ de altura ≤ 0,1 unidade) e não entra; o FlatBottom (3340374) tem o mesmo contorno e outro fundo, e
  entra. O Fixed não tem unidade: 10,961 = razão em planta com o FlatBottom (304 mm). `K_HEXAGONO = 1,32` (escala de projeto sobre os dois, na lista): em mm reais o duelo normal
  termina por ring-out em 0,14 a 0,20 s (tigela de Ø interno 249 mm, lançamento em ±120 mm); com 1,32 a tigela fica em Ø 330 e o duelo dura 0,4 a 1,7 s, como no `bb10` (0,5 a 1,05 s).
  O hexágono sai com ~402 mm de ponta a ponta (o BB-10 real: 446). Para o tamanho do arquivo: `K_HEXAGONO = 1`, `npm run pipeline:estadio` e refazer a tabela deste teste.
- **Limitação da arena radial** (hexágonos e octógono; `medir-parede.ts` não muda): o anel de medição (meio da parede medida) passa além dos lados do polígono, onde o mapa é 0, e a "saída" medida ali
  é só o contorno acabando (altura 0,0 a 0,9 mm no anel). Hexágonos: as 6 saídas estão nos centros dos lados; octógono: 4 de 5 (a de 310°, 8,5°, é um vão de verdade). Quem rola por um lado
  conta como fora só em `raioFora` (hexágono 206 mm, contra a borda real em ~176 mm: ~30 mm de zona fantasma).
- **`pigworthy-centro`** é um fragmento (disco de Ø 182 mm de um estádio de 470 mm em peças): em mm reais não cabe o lançamento do duelo (±120 mm). Escala de projeto 1,813
  (Ø 330, como a tigela do BB-10), uma linha em `estadios-outros-lista.ts`; sem parede, o duelo termina em 0,15 s. **`caneruyank-octogono`**: a unidade é palpite (largura de 372 mm do Burst Standard
  Type); dá 71,6 mm de altura (a ficha cita 7 cm) e Ø interno 322 mm. Com 0,1 mm/unidade seria 283 mm de largura.
- **`burst-custom`**: 2 `o` e 5 `g` (não 7 objetos); a placa de 200 mm tem 4 abas de canto que ficam de fora. Escala 372 ÷ 200 = 1,86 (Burst Standard Type: 37,2 cm com as
  barreiras, worldbeyblade.org; ~41 cm na Beyblade Wiki, fator 2,05). Os arcos de parede (106, 67 e 62 mm) não são cópia do B-09 (3 paredes de 18 cm). A tigela é rasa: o duelo termina em 0,2 s.
- Duelo Storm Pegasus × Rock Leone, 3 sementes, estilo normal: `bb10` 0,5 a 1,05 s; DS 0,45 a 8,2 s (o Ice passa de 20 s em 2 das 3); hexágonos (×1,32) 0,4 a 1,7 s; Caneruyank 0,6 a 1,3 s.
- Estádio sem paleta em `cores-estadio.ts` (o `bb10`, o `arena`, os do dump e os dois do dono) fica no degradê por altura.
