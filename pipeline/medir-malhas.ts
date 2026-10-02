// claude---(pipeline-malhas)
// uso: node pipeline/medir-malhas.ts [--workers N]  → escreve data/geometria/<id>.gerado.ts e imprime a tabela.
// claude---(massa-aberta) as peças rodam em worker_threads (padrão: núcleos − 1; 0 = serial); o resultado é o
// mesmo, e a ordem dos arquivos e da tabela é a de FONTES.
import { mkdirSync, writeFileSync } from 'node:fs';
import { availableParallelism } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { FONTES } from './fontes.ts';
import { medirPorId } from './geometria-trabalhador.ts';
import type { MedidaGeometria } from './geometria.ts';
import { mapaParalelo } from './paralelo.ts';
import type { Geometria } from '../src/content/formatos-gerados.ts';

const num = (x: number): string => String(Number(x.toPrecision(12)));
const vec = (o: Record<string, number>): string => `{ ${Object.entries(o).map(([k, v]) => `${k}: ${num(v)}`).join(', ')} }`;

function codigo(g: Geometria): string {
  // claude---(massa-aberta) metodo, passoMm e malhaHash entram no arquivo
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
  metodo: '${g.metodo}',${g.passoMm === undefined ? '' : `\n  passoMm: ${num(g.passoMm)},`}
  malhaHash: '${g.malhaHash}',
} satisfies Geometria;
`;
}

const i = process.argv.indexOf('--workers');
const workers = i < 0 ? Math.max(1, availableParallelism() - 1) : Number(process.argv[i + 1]);
if (!Number.isInteger(workers) || workers < 0) throw new Error('--workers inválido');
const pasta = join(fileURLToPath(new URL('.', import.meta.url)), '..', 'data', 'geometria');
mkdirSync(pasta, { recursive: true });
console.log(`${workers === 0 ? 'serial' : `${workers} workers`}\nid              | método     | vol cm³ | yMin..yMax mm | raioMax mm | centro x,z mm | abertura | incerta | s`);
const ids = FONTES.map((f) => f.id);
const medidas: MedidaGeometria[] = workers === 0
  ? ids.map(medirPorId)
  : await mapaParalelo<string, MedidaGeometria>(new URL('./geometria-trabalhador.ts', import.meta.url), ids, workers);
FONTES.forEach((f, k) => {
  const { geometria: g, abertura, fracaoIncerta, segundos } = medidas[k]!;
  writeFileSync(join(pasta, `${f.id}.gerado.ts`), codigo(g));
  console.log([
    f.id.padEnd(15),
    `${g.metodo}${g.passoMm === undefined ? '' : ` ${g.passoMm}`}`.padEnd(10),
    (g.volume * 1e6).toFixed(3).padStart(7),
    `${(g.yMin * 1e3).toFixed(2)}..${(g.yMax * 1e3).toFixed(2)}`.padStart(13),
    (g.raioMax * 1e3).toFixed(2).padStart(10),
    `${(g.centro.x * 1e3).toFixed(2)},${(g.centro.z * 1e3).toFixed(2)}`.padStart(13),
    `${abertura.toFixed(1)}%`.padStart(8),
    (fracaoIncerta === null ? '-' : `${(100 * fracaoIncerta).toFixed(1)}%`).padStart(7),
    segundos.toFixed(0).padStart(3),
  ].join(' | '));
});
