// claude---(trig)
// Começo comum das medidas da trilha trig (trig-args.ts, trig-comparar.ts): carimbo do commit e o cadeado da fila
// comum a todas as worktrees (o mesmo caminho do src/tools/fila/medir.ts), solto na saída do processo. Existe porque
// essas medidas não podem virar script do package.json nesta trilha (só arquivos novos).

import { execFileSync } from 'node:child_process';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { carimbar, rotulo } from '../carimbo/carimbo.ts';
import { esperar, soltar } from '../fila/fila.ts';

export const RAIZ = join(fileURLToPath(new URL('.', import.meta.url)), '..', '..', '..');

/** Imprime o carimbo e espera a vez na fila (teto de 20 min); sai com código 3 se o teto vencer. */
export async function abrirMedida(nome: string): Promise<void> {
  const c = carimbar(RAIZ);
  console.log(`[medida] ${rotulo(c)} · ramo ${c.ramo} · ${c.quando} · ${nome}`);
  if (c.sujo) console.log('[medida] AVISO: há mudança sem commit; esta medida não vale como evidência de um commit');
  const comum = resolve(RAIZ, execFileSync('git', ['rev-parse', '--git-common-dir'], { cwd: RAIZ, encoding: 'utf8' }).trim());
  const cadeado = process.env.BEY_FILA ?? join(dirname(comum), '.fila-medicao');
  const dono = { pid: process.pid, onde: RAIZ, oque: `diag ${nome}`, desde: new Date().toISOString() };
  if (!(await esperar(cadeado, dono, 20 * 60_000, 5000, (d) => console.log(`[fila] esperando: ${d.oque} (pid ${d.pid})`)))) {
    console.error('[fila] teto de 20 min vencido; nada foi rodado');
    process.exit(3);
  }
  process.on('exit', () => soltar(cadeado, process.pid));
}
