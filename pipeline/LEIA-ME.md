# pipeline
Scripts que transformam o acervo (`D:\beyblade\acervo`, fora do repo) em `data/*.gerado.ts`.
`npm run pipeline:geometria` (malhas → volume, centro, inércia) · `npm run pipeline:estadio` (bb_1 → mapa de altura) · `npm run pipeline:contornos` (rodas, clear wheels e tracks → raio em 128 ângulos por fatia de 1 mm).
Depende de: `node:fs` e `src/content/formatos-gerados.ts`. Acervo em outro lugar: variável `BEY_ACERVO`.
Malha aberta (abertura > 2%, a dispersão entre os volumes por eixo): volume, centroide e inércia vêm de voxels de 0,25 mm, dentro se o número de enrolamento generalizado passa de 0,5 (`enrolamento.ts`, `massa-voxel.ts`); malha fechada usa a divergência (`massa.ts`). Cada `.gerado.ts` guarda `metodo`, `passoMm` e `malhaHash`. `npm run pipeline:geometria` usa núcleos − 1 workers (`--workers 0` = serial), ~1,5 min.
Limitação: o sólido é uniforme (densidade 1); o dump tem partes de espessura zero que o voxel ignora.
