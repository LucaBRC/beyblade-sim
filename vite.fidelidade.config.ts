// claude---(fidelidade)
// Testes de fidelidade (lentos): npm run fidelidade. Separados do npm test de propósito.
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['tests/fidelidade/**/*.fid.ts'],
    testTimeout: 1_800_000,
  },
});
