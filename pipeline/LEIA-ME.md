# pipeline
Scripts que transformam o acervo (`D:\beyblade\acervo`, fora do repo) em `data/*.gerado.ts`.
`npm run pipeline:geometria` (malhas → volume, centro, inércia) · `npm run pipeline:estadio` (bb_1 → mapa de altura) · `npm run pipeline:contornos` (rodas, clear wheels e tracks → raio em 128 ângulos por fatia de 1 mm).
Depende de: `node:fs` e `src/content/formatos-gerados.ts`. Acervo em outro lugar: variável `BEY_ACERVO`.
Limitação: as malhas do dump não são fechadas; volume e inércia axial são confiáveis, centro e inércia transversal são aproximados.
