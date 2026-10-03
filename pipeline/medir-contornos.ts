// claude---(pipeline-contornos)
// uso: node pipeline/medir-contornos.ts  → escreve data/contornos/<id>.gerado.ts e imprime a tabela.
// Rodas de metal, clear wheels e tracks: n = 128 ângulos, fatias de 1 mm.
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { FONTES, carregarBorracha, carregarTriangulos } from './fontes.ts'; // claude---(integra-stl) carregarBorracha
import type { Fonte } from './fontes.ts';
import { contornoDe } from './contorno.ts';
import type { Faixa } from './contorno.ts';

const N = 128;
const ALTURA_FAIXA = 1e-3; // m
const MM = 1e-3;

const num = (x: number): string => String(Number(x.toPrecision(6)));

const linhasDe = (faixas: readonly Faixa[]): string =>
  faixas.map((x) => `    { y0: ${num(x.y0)}, y1: ${num(x.y1)}, raios: [${x.raios.map(num).join(', ')}] },`).join('\n');

function codigo(f: Fonte, faixas: readonly Faixa[], borracha?: readonly Faixa[]): string {
  const blocoBorracha = borracha ? `  borracha: [\n${linhasDe(borracha)}\n  ],\n` : '';
  return `// gerado por pipeline/medir-contornos.ts — não editar à mão
import type { ContornoGerado } from '../../src/content/formatos-gerados.ts';

export default {
  id: '${f.id}',
  origem: '${f.origem}',
  n: ${N},
  faixas: [
${linhasDe(faixas)}
  ],
${blocoBorracha}} satisfies ContornoGerado;
`;
}

const pasta = join(fileURLToPath(new URL('.', import.meta.url)), '..', 'data', 'contornos');
mkdirSync(pasta, { recursive: true });
let fracaoBorracha = '';
console.log('id              | fatias | maior raio mm | tempo s');
for (const f of FONTES.filter((x) => /^(mw|cw|tr)-/.test(x.id) || x.fundo4d === true)) { // claude---(sistema-4d) e o fundo 4D
  const t0 = performance.now();
  // o carregarTriangulos devolve mm; o contorno do jogo é em metros
  const tri = carregarTriangulos(f).map((v) => v * MM);
  const faixas = contornoDe(tri, { n: N, alturaFaixa: ALTURA_FAIXA });
  let borracha: Faixa[] | undefined;
  const triBorracha = carregarBorracha(f); // claude---(integra-stl) objeto do OBJ ou STL à parte
  if (triBorracha) {
    const extensao = [faixas[0]!.y0, faixas.at(-1)!.y1] as const;
    borracha = contornoDe(triBorracha.map((v) => v * MM), { n: N, alturaFaixa: ALTURA_FAIXA, extensao });
    let deFora = 0;
    for (let k = 0; k < N; k++) {
      const fora = Math.max(...faixas.map((x) => x.raios[k]!));
      if (Math.max(...borracha.map((x) => x.raios[k]!)) >= fora - 0.05 * MM) deFora++;
    }
    fracaoBorracha += `
${f.id}: borracha é a superfície de fora em ${(deFora / N).toFixed(3)} da volta`;
  }
  writeFileSync(join(pasta, `${f.id}.gerado.ts`), codigo(f, faixas, borracha));
  const maior = Math.max(...faixas.map((x) => Math.max(...x.raios)));
  console.log([
    f.id.padEnd(15),
    String(faixas.length).padStart(6),
    ((maior / MM).toFixed(2)).padStart(13),
    ((performance.now() - t0) / 1000).toFixed(1).padStart(7),
  ].join(' | '));
}
if (fracaoBorracha) console.log(fracaoBorracha);
