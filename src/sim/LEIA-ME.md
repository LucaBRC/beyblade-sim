# sim
Física do bey: corpo rígido a 2 kHz, contato da ponta com o chão, rotação livre exata. Emite fatos.
Depende de: `core`. Nunca importa `three`, `content` nem `tools`. Só conhece o `BeySpec`.
Entrada só pela fila de comandos (`comandos.ts`); saída só por fatos e pelo estado lido.
Estender: ponta nova em `tips/`; contato novo num arquivo próprio chamado pelo `mundo.ts`.
