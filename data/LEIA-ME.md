# data
Só dados: peças, beys, estádios e física. Todo número físico tem `fonte(...)`; o incerto é `faixa(min, max)`.
Depende de: só `src/content/autoria.ts` (os auxiliares `g`, `mm`, `faixa`…).
Estender: bey novo = 1 arquivo em `beys/`; peça nova = 1 arquivo em `parts/<tipo>/` + geometria do `pipeline/`.
Os `*.gerado.ts` saem do `pipeline/`: não editar à mão.
