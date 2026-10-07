// claude---(testes-camadas)
// L2 (pesada): os *.pesado.test.ts, que o vitest comum (vite.config.ts) não roda. `npm run testes:pesados`; o portão roda os dois.
// Mesmos tempos limite e workers do vite.config.ts; sem os plugins de servidor (os testes não os usam).
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    maxWorkers: 2, // claude---(slot-teste) idem vite.config.ts
    include: ['tests/**/*.pesado.test.ts'],
    testTimeout: 120_000, // o do vite.config.ts; o amortecimento tem os 240 s dele no próprio teste
    hookTimeout: 120_000,
  },
});
