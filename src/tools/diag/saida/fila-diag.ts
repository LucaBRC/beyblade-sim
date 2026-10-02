// claude---(diag-saida)
// Roda uma medida do diagnóstico com o cadeado da fila de medição (src/tools/fila/fila.ts): os scripts
// daqui não são scripts do npm, então não passam por `npm run medir`, mas respeitam a mesma fila.

import { execFileSync } from 'node:child_process';
import { dirname, join, resolve } from 'node:path';
import { esperar, soltar } from '../../fila/fila.ts';

/** Espera o cadeado até 4 min, roda `corpo` e solta. Sem cadeado: sai com código 3 sem rodar nada. */
export async function comFila(oque: string, corpo: () => Promise<void>): Promise<void> {
  const comum = resolve(execFileSync('git', ['rev-parse', '--git-common-dir'], { encoding: 'utf8' }).trim());
  const cadeado = process.env.BEY_FILA ?? join(dirname(comum), '.fila-medicao');
  const dono = { pid: process.pid, onde: process.cwd(), oque, desde: new Date().toISOString() };
  if (!(await esperar(cadeado, dono, 240_000, 5000, (d) => console.log(`[fila] esperando: ${d.oque} (pid ${d.pid})`)))) {
    console.error('[fila] cadeado ocupado por mais de 4 min; nada rodou');
    process.exit(3);
  }
  try { await corpo(); } finally { soltar(cadeado, process.pid); }
}
