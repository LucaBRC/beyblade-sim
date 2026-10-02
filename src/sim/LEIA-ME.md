# sim
Física do bey: corpo rígido a 2 kHz; contatos ponta × chão, contorno × chão e bey × bey resolvidos juntos
num laço único de impulsos (`impulsos.ts`); rotação livre exata. Emite fatos (`lancou`, `parou`, `saiu`, `choque`).
<!-- claude---(contensou) -->
Na ponta, o atrito de deslizar e o de girar são acoplados (Contensou, `contensou.ts`): girando muito mais rápido do que desliza, a ponta quase não freia a translação.
Depende de: `core`. Nunca importa `three`, `content` nem `tools`. Só conhece os contratos (`bey-spec.ts`,
`materiais.ts`, `arena.ts`, `comandos.ts`).
Entrada só pela fila de comandos (`comandos.ts`); saída só por fatos e pelo estado lido.
Estender: ponta nova em `tips/`; contato novo num arquivo próprio que devolve `ContatoImpulso` e é chamado pelo `mundo.ts`.
Velocidade (Node 24, 02-10-2026): 2 beys em contato contínuo ~26 mil ticks/s (13× o tempo real);
lançados no BB-10 ~50 mil ticks/s; 1 bey sozinho bem mais.
