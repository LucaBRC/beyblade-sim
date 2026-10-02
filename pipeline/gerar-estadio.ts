// claude---(pipeline-estadio)
// uso: node pipeline/gerar-estadio.ts  → escreve data/estadios/bb10.alturas.gerado.ts
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { DIAMETRO_REAL_MM, GRADE_BB10 as G, gerarAlturasBb10 } from './alturas-bb10.ts';

const { dados, bruta, alturas } = gerarAlturasBb10();

const pasta = join(fileURLToPath(new URL('.', import.meta.url)), '..', 'data', 'estadios');
mkdirSync(pasta, { recursive: true });
writeFileSync(
  join(pasta, 'bb10.alturas.gerado.ts'),
  `// gerado por pipeline/gerar-estadio.ts — não editar à mão
import type { AlturasGeradas } from '../../src/content/formatos-gerados.ts';

export default ${JSON.stringify(dados, null, 2)} satisfies AlturasGeradas;
`,
);

const h = (x: number, z: number): number => alturas[Math.round((z - G.origem) / G.passo) * G.n + Math.round((x - G.origem) / G.passo)]!;
let maxIdx = 0;
alturas.forEach((v, i) => {
  if (v > alturas[maxIdx]!) maxIdx = i;
});
const rMax = Math.hypot(G.origem + (maxIdx % G.n) * G.passo, G.origem + Math.floor(maxIdx / G.n) * G.passo);
console.log(`malhas: ${dados.malhas.join(', ')}`);
console.log(`altura no centro: ${h(0, 0).toFixed(2)} mm | máximo: ${alturas[maxIdx]!.toFixed(2)} mm em r = ${rMax.toFixed(1)} mm`);
// claude---(estadio-real) sem raio fixo no log; as faces da parede são medidas pelo content (medirParede) e pelos testes
console.log(`fator de escala: ${dados.fatorEscala!.toFixed(5)} (parede externa → ${DIAMETRO_REAL_MM} mm) | r=80: ${h(80, 0).toFixed(2)} mm | r=140: ${h(140, 0).toFixed(2)} mm`);
console.log(`amostras sem cobertura: ${bruta.filter((v) => v === 0).length} de ${G.n ** 2} | base64: ${(dados.base64.length / 1024).toFixed(0)} KiB`);
