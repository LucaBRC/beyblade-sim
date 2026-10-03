// claude---(fundacao)
import { defineConfig } from 'vitest/config';
import { painelSalvar } from './src/tools/painel/plugin-vite.ts'; // claude---(painel)

export default defineConfig({
  plugins: [painelSalvar()], // claude---(painel) só em `vite serve`: POST /__painel/salvar grava em data/tuning/
  test: {
    include: ['tests/**/*.test.ts'],
    testTimeout: 120_000,
  },
});
