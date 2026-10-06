// claude---(tigela-lisa)
// Medida leve: BB-10 × BB-10 tigela lisa, física pura e Arcade, 4 pares × N sementes, em filhos (um por núcleo). Uso:
//   node src/tools/diag/tigela-lisa/medir.ts <saida.json> [sementes=5] [estadios=bb10,bb10-liso]
// Depois: node src/tools/diag/tigela-lisa/resumo.ts <saida.json>
import { execSync, spawn } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { availableParallelism } from 'node:os';
import type { Medida } from './duelo.ts';

const [saida = 'tigela-lisa.json', sementes = '5', estadios = 'bb10,bb10-liso'] = process.argv.slice(2);
const filhos = availableParallelism();
const roda = (k: number): Promise<Medida[]> => new Promise((ok, erro) => {
  const f = spawn(
    process.execPath, [new URL('./trabalhador.ts', import.meta.url).pathname, String(k), String(filhos), sementes, estadios],
    { stdio: ['ignore', 'pipe', 'inherit'] }
  );
  const p: Buffer[] = [];
  f.stdout.on('data', (x: Buffer) => p.push(x));
  f.on('close', (c) => (c === 0 ? ok(JSON.parse(Buffer.concat(p).toString()) as Medida[]) : erro(new Error(`filho ${k}: ${c}`))));
});
const carimbo = (
  () => {
    try {
      const h = execSync('git rev-parse --short HEAD', { encoding: 'utf8' }).trim();
      return execSync('git status --porcelain --untracked-files=no', { encoding: 'utf8' }).trim() ? `${h}*` : h;
    } catch { return '?'; }
  }
)();
const t0 = performance.now();
const tudo = (await Promise.all(Array.from({ length: filhos }, (_, k) => roda(k)))).flat();
writeFileSync(saida, JSON.stringify({ carimbo, medidas: tudo }));
console.log(`carimbo ${carimbo}: ${tudo.length} duelos em ${((performance.now() - t0) / 1000).toFixed(0)} s (${filhos} filhos) → ${saida}`);
