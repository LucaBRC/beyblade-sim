// claude---(pacote-no-portao) Só para o pacote-recursos-contrato.pesado.test.ts: roda a fixture do pacote, que o vitest comum e o pesado não enxergam.
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    root: fileURLToPath(new URL('../../../', import.meta.url)),
    include: ['tests/pipeline/pacote-recursos/pacote.fixture.ts'],
    testTimeout: 30_000,
  },
});
