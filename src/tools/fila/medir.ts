// claude---(infra-agentes)
// npm run medir -- <script do npm> [argumentos]: roda uma medida pesada na fila comum a todas as
// worktrees (ver fila.ts) e carimba o começo da saída com o commit. Exemplos:
//   npm run medir -- fidelidade
//   npm run medir -- bench storm-pegasus-105rf meteo-l-drago-lw105lf -n 200
//   npm run medir -- --teto-min 60 calibrar
// O cadeado mora no repositório principal (git-common-dir), então todas as worktrees enxergam o mesmo.

import { spawn, execFileSync } from 'node:child_process';
import { dirname, join, resolve } from 'node:path';
import { carimbar, rotulo } from '../carimbo/carimbo.ts';
import { esperar, soltar } from './fila.ts';

const args = process.argv.slice(2);
let tetoMin = 30;
if (args[0] === '--teto-min') { tetoMin = Number(args[1]); args.splice(0, 2); }
const [script, ...resto] = args;
if (!script || !Number.isFinite(tetoMin) || tetoMin <= 0) {
  console.error('uso: npm run medir -- [--teto-min N] <script> [argumentos]');
  process.exit(2);
}

const comum = resolve(execFileSync('git', ['rev-parse', '--git-common-dir'], { encoding: 'utf8' }).trim());
const cadeado = process.env.BEY_FILA ?? join(dirname(comum), '.fila-medicao');
const c = carimbar();
const dono = { pid: process.pid, onde: process.cwd(), oque: [script, ...resto].join(' '), desde: new Date().toISOString() };

const pegou = await esperar(cadeado, dono, tetoMin * 60_000, 5000, (d) =>
  console.log(`[fila] esperando: ${d.oque} (pid ${d.pid}, ${d.onde}, desde ${d.desde})`));
if (!pegou) {
  console.error(`[fila] teto de ${tetoMin} min vencido esperando o cadeado ${cadeado}; nada foi rodado`);
  process.exit(3);
}

console.log(`[medida] ${rotulo(c)} · ramo ${c.ramo} · ${c.quando} · npm run ${dono.oque}`);
if (c.sujo) console.log('[medida] AVISO: há mudança sem commit; esta medida não vale como evidência de um commit');
// o npm-cli.js pelo próprio node (npm_execpath, que o `npm run` define): sem shell, argumentos sem concatenação
const npmCli = process.env.npm_execpath;
if (!npmCli) { console.error('rode por `npm run medir -- ...` (falta npm_execpath)'); soltar(cadeado, process.pid); process.exit(2); }
const filho = spawn(process.execPath, [npmCli, 'run', script, ...(resto.length ? ['--', ...resto] : [])], { stdio: 'inherit' });
const liberar = () => soltar(cadeado, process.pid);
for (const s of ['SIGINT', 'SIGTERM'] as const) process.on(s, () => { filho.kill(s); liberar(); process.exit(130); });
filho.on('exit', (codigo) => {
  liberar();
  console.log(`[medida] fim ${rotulo(c)} · código ${codigo}`);
  process.exit(codigo ?? 1);
});
