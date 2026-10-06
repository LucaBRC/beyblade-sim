// claude---(estadio-arena)
// uso: node pipeline/gerar-arena.ts  → escreve data/estadios/arena.alturas.gerado.ts (não precisa do acervo)
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { GRADE_ARENA as G, PERFIL_ARENA as P, gerarAlturasArena } from './alturas-arena.ts';

const { dados, alturas } = gerarAlturasArena();

const pasta = join(fileURLToPath(new URL('.', import.meta.url)), '..', 'data', 'estadios');
writeFileSync(
  join(pasta, 'arena.alturas.gerado.ts'),
  `// gerado por pipeline/gerar-arena.ts — não editar à mão
import type { AlturasGeradas } from '../../src/content/formatos-gerados.ts';

export default ${JSON.stringify(dados, null, 2)} satisfies AlturasGeradas;
`,
);

const h = (x: number, z: number): number => alturas[Math.round((z - G.origem) / G.passo) * G.n + Math.round((x - G.origem) / G.passo)]!;
const c = Math.SQRT1_2;
console.log(
  `centro ${h(0, 0).toFixed(2)} mm | crista (r ${P.raioCrista.toFixed(0)}) ${
    h(Math.round(P.raioCrista), 0).toFixed(2)
  } | borda (r ${P.raio - 1}) ${h(P.raio - 1, 0).toFixed(2)}`
);
console.log(
  `topo da parede ${h(P.raio + 5, 0).toFixed(2)} mm | bolso a 45°, r ${P.raio + 5}: ${
    h(Math.round((P.raio + 5) * c), Math.round((P.raio + 5) * c)).toFixed(2)
  } mm`
);
console.log(`base64: ${(dados.base64.length / 1024).toFixed(0)} KiB`);
