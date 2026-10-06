// claude---(vfx-opus)
// Custo de GPU das direções de VFX, na GTX 1060, pelo Edge headless (cdp.ts): a demo em ?medir=<sigla>&cena=rastro, 1920×1080,
// 0 (sem direção, a linha de base) e as 3 direções, em 2 rodadas (vale a 2ª: a 1ª aquece o cache de shader do navegador).
// Suba antes o vite (npx vite --port 5182 --strictPort). Pega o cadeado da fila: a GPU livre de outra medida.
// uso: node src/tools/diag/folhas/custo.ts [--siglas 0,A,B,C] [--rodadas 2]

import { execSync } from 'node:child_process';
import { abrirEdge } from './cdp.ts';
import { comFila } from '../saida/fila-diag.ts';

const arg = (nome: string, padrao: string): string => {
  const i = process.argv.indexOf(`--${nome}`); return i >= 0 ? (process.argv[i + 1] ?? padrao) : padrao;
};
const siglas = arg('siglas', '0,A,B,C').split(','), rodadas = Number(arg('rodadas', '2'));
let carimbo = execSync('git rev-parse --short HEAD').toString().trim();
if (execSync('git status --porcelain --untracked-files=no').toString().trim()) carimbo += '*';

await comFila('custo das direções de VFX', async () => {
  const nav = await abrirEdge('1920,1080');
  try {
    console.log(`carimbo ${carimbo}`);
    for (let r = 1; r <= rodadas; r++) {
      for (const s of siglas) {
        await nav.ir(`http://localhost:5182/src/tools/visao/vfx-demo/?medir=${s}&cena=rastro`, 'window.__resultado !== undefined', 120);
        console.log(`rodada ${r} ${JSON.stringify(await nav.avaliar('window.__resultado'))}`);
      }
    }
  } finally {
    if (nav.console.length) console.log('console:\n' + nav.console.filter((x) => !x.includes('X4122')).slice(0, 10).join('\n'));
    nav.fechar();
  }
});
process.exit(0);
