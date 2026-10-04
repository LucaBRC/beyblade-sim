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
