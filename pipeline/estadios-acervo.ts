// claude---(integra-assets)
// uso: node pipeline/estadios-acervo.ts → escreve data/estadios/<id>.alturas.gerado.ts dos estádios modelados do acervo.
// O alturas.json do acervo já vem no formato AlturasGeradas, em mm reais (uint16 de 0,01 mm, sem desfoque); aqui ele ganha o desfoque do BB-10
// (σ 1,5 mm: o chão em grade lê normais por diferença finita e as quinas de 1 mm da rasterização viram degraus) e o id do arquivo.
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ACERVO } from './fontes.ts';
import { codificarUint16, desfocar } from './estadio.ts';
import type { AlturasGeradas } from '../src/content/formatos-gerados.ts';

const ESTADIOS_ACERVO = ['estadio-ikpoo-modular', 'estadio-cardavid3234'] as const;
const SIGMA_MM = 1.5;

function alturasDoAcervo(id: string): AlturasGeradas {
const pasta = join(ACERVO, 'modelagem', id);
const a = JSON.parse(readFileSync(join(pasta, 'alturas.json'), 'utf8')) as AlturasGeradas;
const bytes = Buffer.from(a.base64, 'base64');
const bruta = new Float64Array(a.n * a.n).map((_, i) => bytes.readUInt16LE(2 * i) * a.unidadeMm);
const alturas = desfocar(bruta, a.n, SIGMA_MM / a.passoMm);
return { ...a, id, origem: `acervo/modelagem/${id}/alturas.json`, sigmaMm: SIGMA_MM, base64: codificarUint16(alturas, a.unidadeMm) };
}

const pasta = join(fileURLToPath(new URL('.', import.meta.url)), '..', 'data', 'estadios');
for (const id of ESTADIOS_ACERVO) {
  const d = alturasDoAcervo(id);
  writeFileSync(join(pasta, `${id}.alturas.gerado.ts`), `// gerado por pipeline/estadios-acervo.ts — não editar à mão
import type { AlturasGeradas } from '../../src/content/formatos-gerados.ts';

export default ${JSON.stringify(d, null, 2)} satisfies AlturasGeradas;
`);
  console.log(`${id}: n=${d.n}, passo ${d.passoMm} mm, base64 ${(d.base64.length / 1024).toFixed(0)} KiB`);
}
