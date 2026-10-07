// claude---(testes-camadas) Só para o exige-assets.pesado.test.ts: roda a fixture do contrato, que o vitest comum e o pesado não enxergam (não casa *.test.ts).
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    root: fileURLToPath(new URL('../../../', import.meta.url)),
    include: ['tests/pipeline/exige-assets/*.fixture.ts'],
    testTimeout: 30_000,
  },
});
