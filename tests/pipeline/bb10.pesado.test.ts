// claude---(pipeline-estadio)
// claude---(testes-camadas) L2 (pesada): lê o acervo; roda por npm run testes:pesados e pelo portão, não no vitest comum (vite.config.ts).
// O arquivo data/estadios/bb10.alturas.gerado.ts está em dia com o que o pipeline gera hoje do acervo; o resto do bb10 está no bb10.test.ts (comum).
import { it, expect } from 'vitest';
import { resolve, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { ACERVO } from '../../pipeline/fontes.ts';
import { gerarAlturasBb10 } from '../../pipeline/alturas-bb10.ts';
import type { AlturasGeradas } from '../../src/content/formatos-gerados.ts';
import { ausentes, describeAssets, itAssets } from './exige-assets.ts'; // claude---(testes-camadas)

async function carregar(): Promise<AlturasGeradas> {
  const caminho = resolve(join(fileURLToPath(new URL('.', import.meta.url)), '..', '..', 'data', 'estadios', 'bb10.alturas.gerado.ts'));
  return (await import(pathToFileURL(caminho).href)).default;
}

describeAssets('estádio bb10 (acervo)', ausentes(ACERVO), () => {
  it('arquivo data/estadios está em dia com o acervo', async () => {
    expect((await carregar()).base64 === gerarAlturasBb10().dados.base64).toBe(true);
  });
});
