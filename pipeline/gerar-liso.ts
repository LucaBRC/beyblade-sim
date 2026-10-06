// claude---(tigela-lisa)
// uso: node pipeline/gerar-liso.ts  → escreve data/estadios/bb10-liso.alturas.gerado.ts a partir de bb10.alturas.gerado.ts
// (não precisa do acervo; rode `npm run pipeline:estadio` antes se o mapa do BB-10 mudar)
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gerarAlturasBb10Liso, perfilBb10 } from './alturas-bb10-liso.ts';
import { avaliarPerfil } from './perfil-tigela.ts';
import type { AlturasGeradas } from '../src/content/formatos-gerados.ts';

const pasta = join(fileURLToPath(new URL('.', import.meta.url)), '..', 'data', 'estadios');
const texto = readFileSync(join(pasta, 'bb10.alturas.gerado.ts'), 'utf8');
const base = JSON.parse(texto.slice(texto.indexOf('{', texto.indexOf('export default')), texto.lastIndexOf('}') + 1)) as AlturasGeradas;
const perfil = perfilBb10();
const { dados } = gerarAlturasBb10Liso(base, perfil);
writeFileSync(
  join(pasta, 'bb10-liso.alturas.gerado.ts'),
  `// gerado por pipeline/gerar-liso.ts — não editar à mão
import type { AlturasGeradas } from '../../src/content/formatos-gerados.ts';

export default ${JSON.stringify(dados, null, 2)} satisfies AlturasGeradas;
`,
);
console.log(
  `perfil: ra ${perfil.ra} mm, ${perfil.nos.length - 1} segmentos; z(162,06) = ${
    avaliarPerfil(perfil, 162.06).z.toFixed(3)
  } mm | base64: ${(dados.base64.length / 1024).toFixed(0)} KiB`
);
