# sim
Física do bey: corpo rígido a 2 kHz; contatos ponta × chão, contorno × chão e bey × bey resolvidos juntos
num laço único de impulsos (`impulsos.ts`); rotação livre exata. Emite fatos (`lancou`, `parou`, `saiu`, `choque` e, se ligado, `contato`).
<!-- claude---(contensou) -->
Na ponta, o atrito de deslizar e o de girar são acoplados (Contensou, `contensou.ts`): girando muito mais rápido do que desliza, a ponta quase não freia a translação.
Depende de: `core`. Nunca importa `three`, `content` nem `tools`. Só conhece os contratos (`bey-spec.ts`,
`materiais.ts`, `arena.ts`, `comandos.ts`).
Entrada só pela fila de comandos (`comandos.ts`); saída só por fatos e pelo estado lido.
Comandos: `lancar` e `impulso` (o especial: `{ tick, tipo: 'impulso', corpo, impulso: Vec3 (N·s, no centro de massa),
custoGiro: 0–1 }` faz Δv = J/m e L ← L·(1 − custoGiro), no começo do tick, na ordem da fila; fora de [0, 1] ou
não finito, `enfileirar` recusa; corpo não lançado ou já parado: ignora). Código em `comando-impulso.ts`.
Fato `contato` (`fatos-contato.ts`): opcional, `criarMundo({ fatosContato: { cada: N } })`, desligado por padrão. A cada N
ticks, um por contato com jn > 0: `a`, `b` (índice do corpo; −1 = estádio), `par` ('ponta-chao' | 'roda-chao' |
'bey-bey'), `ponto`, `normal` (de b para a), `forca` (jn/dt, N), `deslizamento` (|v_t| no ponto depois de resolver, m/s),
`giroRelativo` ((ω_a − ω_b)·normal, rad/s), `materiais` (de a e de b; estádio = plástico; ponta de borracha = borracha,
as outras pontas = plástico, porque a spec não guarda o material da ponta). Só saída: sai de UM lugar do `mundo.ts`,
depois do solver, dos `ContatoImpulso` resolvidos e do jn acumulado; não toca o estado, então o hash é o mesmo ligado ou desligado.
Contato novo ou ponto novo no solver: dar o rótulo (par e materiais) no `rotulos[índice do contato]` (em `contatos-passo.ts`;
um fato por ponto ativo do manifold).
Estender: ponta nova em `tips/`; contato novo num arquivo próprio que devolve `ContatoImpulso` e é chamado pelo `contatos-passo.ts`.
Manifold e warm start (`OpcoesMundo.contato`; manifold ligado e warm start desligado por padrão;
os dois desligados = o sim de antes do manifold bit a bit): até 3 pontos
por par no bey × bey (`manifold-beys.ts`) e na roda × estádio (`manifold-roda.ts`), escolhidos em `manifold.ts`;
a normal dos grupos de 2+ pontos sai do LCP em bloco (`bloco.ts`); o warm start casa pontos por proximidade no
mundo (`warm-start.ts`). `impulsos.ts` só tem os ganchos (`GanchosLaco`).
Velocidade (Node 24, 02-10-2026): 2 beys em contato contínuo ~26 mil ticks/s (13× o tempo real);
lançados no BB-10 ~50 mil ticks/s; 1 bey sozinho bem mais.
