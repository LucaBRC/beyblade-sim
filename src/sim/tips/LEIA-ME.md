# sim/tips
Um `TipModel` por forma de ponta: diz onde a ponta toca o chão (ponto, normal, penetração, atrito de giro).
Depende de: `core`, `sim/corpo`, `sim/chao`.
Estender: arquivo novo aqui + 1 linha em `index.ts` (o tsc acusa forma sem modelo) + teste em `tests/sim/pontas.test.ts`.
O atrito e a restituição vêm do `BeySpec`; o modelo só cuida da geometria do apoio.
