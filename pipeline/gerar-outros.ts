// claude---(leva-estadios-outros)
// uso: node pipeline/gerar-outros.ts → escreve data/estadios/<id>.alturas.gerado.ts dos estádios do DS, do Thingiverse e do Tinkercad do dono.
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gerarAlturasOutros } from './estadios-outros.ts';
import { ESTADIOS_OUTROS } from './estadios-outros-lista.ts';

const pasta = join(fileURLToPath(new URL('.', import.meta.url)), '..', 'data', 'estadios');
mkdirSync(pasta, { recursive: true });
for (const e of ESTADIOS_OUTROS) {
  const { dados, bruta, alturas } = gerarAlturasOutros(e);
  writeFileSync(
    join(pasta, `${e.id}.alturas.gerado.ts`),
    `// gerado por pipeline/gerar-outros.ts — não editar à mão
import type { AlturasGeradas } from '../../src/content/formatos-gerados.ts';

export default ${JSON.stringify(dados, null, 2)} satisfies AlturasGeradas;
`,
  );
  const sem = bruta.filter((v) => v === 0).length;
  const topo = alturas.reduce((m, v) => Math.max(m, v), 0);
  console.log(
    `${e.id}: n=${dados.n}, ${dados.malhas.length} malhas, topo ${topo.toFixed(1)} mm, sem cobertura ${sem} de ${dados.n ** 2}, base64 ${
      (dados.base64.length / 1024).toFixed(0)
    } KiB`
  );
}
