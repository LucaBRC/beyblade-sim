// claude---(pipeline-malhas)
// uso: node pipeline/medir-malhas.ts  → escreve data/geometria/<id>.gerado.ts e imprime a tabela.
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { FONTES, carregarTriangulos } from './fontes.ts';
import { geometriaDe } from './geometria.ts';
import { volumesPorEixo } from './massa.ts';
import type { Geometria } from '../src/content/formatos-gerados.ts';

const num = (x: number): string => String(Number(x.toPrecision(12)));
const vec = (o: Record<string, number>): string => `{ ${Object.entries(o).map(([k, v]) => `${k}: ${num(v)}`).join(', ')} }`;

function codigo(g: Geometria): string {
  return `// gerado por pipeline/medir-malhas.ts — não editar à mão
import type { Geometria } from '../../src/content/formatos-gerados.ts';

export default {
  id: '${g.id}',
  origem: '${g.origem}',
  volume: ${num(g.volume)},
  centro: ${vec(g.centro)},
  inerciaPorDensidade: ${vec(g.inerciaPorDensidade)},
  yMin: ${num(g.yMin)},
  yMax: ${num(g.yMax)},
  raioMax: ${num(g.raioMax)},
} satisfies Geometria;
`;
}

const pasta = join(fileURLToPath(new URL('.', import.meta.url)), '..', 'data', 'geometria');
mkdirSync(pasta, { recursive: true });
console.log('id              | vol cm³ | yMin..yMax mm | raioMax mm | centro x,z mm | abertura (Vx,Vy,Vz)');
for (const f of FONTES) {
  const tri = carregarTriangulos(f);
  const g = geometriaDe(f, tri);
  writeFileSync(join(pasta, `${f.id}.gerado.ts`), codigo(g));
  const v = volumesPorEixo(tri);
  const abertura = (100 * (Math.max(...v) - Math.min(...v))) / Math.abs(v[0]!);
  console.log([
    f.id.padEnd(15),
    (g.volume * 1e6).toFixed(3).padStart(7),
    `${(g.yMin * 1e3).toFixed(2)}..${(g.yMax * 1e3).toFixed(2)}`.padStart(13),
    (g.raioMax * 1e3).toFixed(2).padStart(10),
    `${(g.centro.x * 1e3).toFixed(2)},${(g.centro.z * 1e3).toFixed(2)}`.padStart(13),
    `${abertura.toFixed(0)}%`.padStart(6),
  ].join(' | '));
}
