<!-- claude---(arenas-codex) -->
# Estádios

`bb10.ts` usa uma grade gerada. Os `lab-*.ts` usam somente o esquema paramétrico existente:
perfil radial, cristas com entalhes e parede circular com aberturas e blocos.
O Node descobre `data/**/*.ts`; o navegador usa o mesmo padrão via Vite. A rota `lab-*`
preenche `dados.laboratorios` automaticamente, sem lista explícita.

## Arenas de laboratório

Valores abaixo são os meios das faixas de design, antes de tuning; comprimentos em mm.
As referências reais e suas URLs estão no topo de cada arquivo. São inspirações, não réplicas medidas.

| Id / arquivo | Nome | Inspiração | Raio do piso | Perfil | Cristas | Parede / saídas / blocos |
|---|---|---|---|---|---|---|
| `lab-padrao` | Laboratório (padrão) | Referência visual do dono | 300 | Disco, 3° | Um anel, um entalhe | Vertical, 45; 3 × 16°; 6 blocos de 70 |
| `lab-ataque` | Ataque aberto | Beystadium Attack Type (BB-10 / conjunto BB-09) | 220 | Disco, 4° | Um anel baixo | Vertical, 20; 3 × 40°; sem blocos |
| `lab-stamina` | Stamina fechado | Beystadium Stamina Type (BB-18) | 165 | Tigela, 14° | Nenhuma | Vertical, 60; sem saídas nem blocos |
| `lab-crista-dupla` | Crista dupla | Super Control Beyblade Stadium | 190 | Disco, 6° | Dois anéis; entalhe no interno | 80°, 30; 3 × 22°; sem blocos |
| `lab-blocos` | Seis blocos | Beystadium Balance Type (BB-14) | 180 | Disco, 5° | Um patamar em degrau, um entalhe | 75°, 24; 6 × 18°; 6 blocos de 45 |
| `lab-compacta` | Combate compacto | Beystadium Super Attack Type (BB-41) | 115 | Tigela, 8° | Nenhuma | Vertical, 26; 3 × 30°; sem blocos |

O anel interno de `lab-crista-dupla` e a distribuição em seis setores de `lab-blocos` são adaptações
de design. O piso e as paredes continuam radiais: não há polígono, bolsão ou mecanismo móvel.
Sem saídas significa parede contínua; não impede um bey de saltar sobre ela.

## Materiais e limite externo

Todas as arenas importam o mesmo `plastico`, exportado por `lab-padrao.ts`, para piso e parede.
Essa reutilização preserva os valores do laboratório original e seu replay. Um módulo auxiliar `.ts`
nesta pasta também seria descoberto e exigiria uma nova exceção no carregador; por isso o objeto
compartilhado permanece no módulo de estádio existente.

O limite `arena.raioFora` cobre o topo do segmento mais alto (inclusive bloco):
`raioPiso + alturaMaxima * cos(inclinacao) / sen(inclinacao) + espessura`.
Para a parede vertical, é apenas `raioPiso + espessura`.

Para criar outra arena, use `estadioLab`, faixas com fonte e um id igual ao nome do arquivo.
Rode os testes de conteúdo e regenere o catálogo. A seleção na visão ainda usa os ids fixos
descritos em `src/tools/visao/LEIA-ME.md`; este passo adiciona somente dados.

<!-- claude---(estadio-arena) -->
## Arena (beyblade-arena)

`arena.ts` usa uma grade analítica gerada por `pipeline/gerar-arena.ts` (`pipeline/alturas-arena.ts`: tigela parabólica
de 33 mm, crista gaussiana de 2,5 mm em 178 mm, parede de 217 mm com 4 bolsos de ±0,26 rad; 1 u do arena = 217 mm).
Ligação, bolsos e limiar: `docs/agentes/estadio-arena-ligacao.md`.
