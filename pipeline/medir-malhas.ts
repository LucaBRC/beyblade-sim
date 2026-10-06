// claude---(pipeline-malhas)
// uso: node pipeline/medir-malhas.ts [--workers N] [--so id1,id2]  → escreve data/geometria/<id>.gerado.ts e imprime a tabela.
// claude---(massa-aberta) as peças rodam em worker_threads (padrão: núcleos − 1; 0 = serial); o resultado é o
// mesmo, e a ordem dos arquivos e da tabela é a de FONTES.
import { mkdirSync, writeFileSync } from 'node:fs';
import { availableParallelism } from 'node:os'; // claude---(massa-aberta)
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { FONTES } from './fontes.ts'; // claude---(massa-aberta)
import { medirPorId } from './geometria-trabalhador.ts'; // claude---(massa-aberta)
import type { MedidaGeometria } from './geometria.ts'; // claude---(massa-aberta)
import { mapaParalelo } from './paralelo.ts'; // claude---(massa-aberta)
import type { Geometria } from '../src/content/formatos-gerados.ts';

const num = (x: number): string => String(Number(x.toPrecision(12)));
const vec = (o: Record<string, number>): string => `{ ${Object.entries(o).map(([k, v]) => `${k}: ${num(v)}`).join(', ')} }`;

// claude---(pilha-assento) o perfil por célula vai junto (base64 numa linha por canal)
function perfil(g: Geometria): string {
  const p = g.perfil;
  if (!p) return '';
  return `
  perfil: {
    passoMm: ${num(p.passoMm)}, i0: ${p.i0}, j0: ${p.j0}, nx: ${p.nx}, nz: ${p.nz}, baseMm: ${num(p.baseMm)}, unidadeMm: ${num(p.unidadeMm)},
    topo: '${p.topo}',
    fundo: '${p.fundo}',
  },`;
}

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
  malhaHash: '${g.malhaHash}',${perfil(g)}
} satisfies Geometria;
`;
}

// claude---(massa-aberta) --workers N, núcleos − 1 por padrão, 0 = serial
const i = process.argv.indexOf('--workers');
const workers = i < 0 ? Math.max(1, availableParallelism() - 1) : Number(process.argv[i + 1]);
if (!Number.isInteger(workers) || workers < 0) throw new Error('--workers inválido');
const pasta = join(fileURLToPath(new URL('.', import.meta.url)), '..', 'data', 'geometria');
mkdirSync(pasta, { recursive: true });
// claude---(massa-aberta) tabela com método, abertura, fração incerta e tempo
console.log(
  `${
    workers === 0 ? 'serial' : `${workers} workers`
  }\nid              | método     | vol cm³ | yMin..yMax mm | raioMax mm | centro x,z mm | abertura | incerta | s`
);
// claude---(massa-aberta)
// claude---(sistema-4d) --so id1,id2 mede só essas peças (as outras ficam como estão; a medida toda leva ~7 min)
const so = process.argv.indexOf('--so');
const escolhidas = so < 0 ? FONTES : FONTES.filter((f) => (process.argv[so + 1] ?? '').split(',').includes(f.id));
if (escolhidas.length === 0) throw new Error('--so: nenhuma peça de FONTES com esses ids');
const ids = escolhidas.map((f) => f.id);
const medidas: MedidaGeometria[] = workers === 0
  ? ids.map(medirPorId)
  : await mapaParalelo<string, MedidaGeometria>(new URL('./geometria-trabalhador.ts', import.meta.url), ids, workers);
escolhidas.forEach((f, k) => { // claude---(massa-aberta)
  const { geometria: g, abertura, fracaoIncerta, segundos } = medidas[k]!;
  writeFileSync(join(pasta, `${f.id}.gerado.ts`), codigo(g));
  console.log([
    f.id.padEnd(15),
    `${g.metodo}${g.passoMm === undefined ? '' : ` ${g.passoMm}`}`.padEnd(10), // claude---(massa-aberta)
    (g.volume * 1e6).toFixed(3).padStart(7),
    `${(g.yMin * 1e3).toFixed(2)}..${(g.yMax * 1e3).toFixed(2)}`.padStart(13),
    (g.raioMax * 1e3).toFixed(2).padStart(10),
    `${(g.centro.x * 1e3).toFixed(2)},${(g.centro.z * 1e3).toFixed(2)}`.padStart(13),
    `${abertura.toFixed(1)}%`.padStart(8), // claude---(massa-aberta)
    (fracaoIncerta === null ? '-' : `${(100 * fracaoIncerta).toFixed(1)}%`).padStart(7), // claude---(massa-aberta)
    segundos.toFixed(0).padStart(3), // claude---(massa-aberta)
  ].join(' | '));
});
