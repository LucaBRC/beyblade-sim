// claude---(fundacao)
import { defineConfig } from 'vitest/config';
import { painelSalvar } from './src/tools/painel/plugin-vite.ts'; // claude---(painel)

export default defineConfig({
  // claude---(electron) todas as telas locais precisam existir no pacote.
  build: {
    rollupOptions: {
      input: ['index.html', 'src/tools/visao/index.html', 'src/tools/painel-arcade/index.html',
        'src/tools/determinismo/index.html', 'src/tools/visao/lab/index.html', 'src/tools/visao/modelos/index.html'],
    },
  },
  plugins: [painelSalvar()], // claude---(painel) só em `vite serve`: POST /__painel/salvar grava em data/tuning/
  test: {
    // claude---(electron) evita saturar a máquina e expirar hooks de carga, sem mudar tolerâncias.
    maxWorkers: 4,
    include: ['tests/**/*.test.ts'],
    testTimeout: 120_000,
  },
});
