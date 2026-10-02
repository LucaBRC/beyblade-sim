# sim
Física do bey: corpo rígido a 2 kHz; contatos ponta × chão, contorno × chão e bey × bey resolvidos juntos
num laço único de impulsos (`impulsos.ts`); rotação livre exata. Emite fatos (`lancou`, `parou`, `saiu`, `choque`).
Depende de: `core`. Nunca importa `three`, `content` nem `tools`. Só conhece os contratos (`bey-spec.ts`,
`materiais.ts`, `arena.ts`, `comandos.ts`).
Entrada só pela fila de comandos (`comandos.ts`); saída só por fatos e pelo estado lido.
Estender: ponta nova em `tips/`; contato novo num arquivo próprio que devolve `ContatoImpulso` e é chamado pelo `contatos-passo.ts`.
Manifold e warm start (`OpcoesMundo.contato`, ligados por padrão; desligados = o sim de antes bit a bit): até 3 pontos
por par no bey × bey (`manifold-beys.ts`) e na roda × estádio (`manifold-roda.ts`), escolhidos em `manifold.ts`;
a normal dos grupos de 2+ pontos sai do LCP em bloco (`bloco.ts`); o warm start casa pontos por proximidade no
mundo (`warm-start.ts`). `impulsos.ts` só tem os ganchos (`GanchosLaco`).
Velocidade (Node 24, 02-10-2026): 2 beys em contato contínuo ~26 mil ticks/s (13× o tempo real);
lançados no BB-10 ~50 mil ticks/s; 1 bey sozinho bem mais.
