// claude---(fundacao)
import { configDefaults, defineConfig } from 'vitest/config';
import { painelSalvar } from './src/tools/painel/plugin-vite.ts'; // claude---(painel)
import { createRequire } from 'node:module'; // claude---(oficina-tela)
import { oficinaCombos } from './src/tools/oficina/plugin-combos.ts'; // claude---(oficina-tela)
import type { TratarCombos } from './src/tools/oficina/plugin-combos.ts'; // claude---(oficina-tela)

// claude---(oficina-tela) a lógica dos combos salvos é a do app (electron/combos.cjs), injetada no plugin do vite
const { tratarCombos } = createRequire(import.meta.url)('./electron/combos.cjs') as { tratarCombos: TratarCombos };

export default defineConfig({
  // claude---(electron) todas as telas locais precisam existir no pacote.
  build: {
    rollupOptions: {
      input: ['index.html', 'src/tools/visao/index.html', 'src/tools/painel-arcade/index.html',
        'src/tools/painel-arcade/nova/index.html', // claude---(janela-j)
        'src/tools/determinismo/index.html', 'src/tools/visao/lab/index.html', 'src/tools/visao/modelos/index.html'],
    },
  },
  plugins: [painelSalvar(), oficinaCombos(tratarCombos)], // claude---(oficina-tela) /__oficina/* grava em D:/beyblade/app/dados/combos-salvos.json // claude---(painel) só em `vite serve`: POST /__painel/salvar grava em data/tuning/
  test: {
    // claude---(electron) evita saturar a máquina e expirar hooks de carga, sem mudar tolerâncias.
    // claude---(slot-teste) 2 por padrão: 4 workers por agente, com 2 agentes, passavam a RAM; o portão do maestro passa --workers 4 explícito
    maxWorkers: 2,
    include: ['tests/**/*.test.ts'],
    // claude---(testes-camadas) L2: *.pesado.test.ts não roda no vitest comum;
    // roda por `npm run testes:pesados` (vite.pesados.config.ts) e pelo portão
    exclude: [...configDefaults.exclude, '**/*.pesado.test.ts'],
    testTimeout: 120_000,
    // claude---(juntar-8) o beforeAll que carrega todos os dados (21 testes) mede 9,5–11 s com a máquina livre (06-10-2026): o padrão de 10 s estoura
    hookTimeout: 120_000,
  },
});
