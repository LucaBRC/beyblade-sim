// claude---(arcade-batalha)
// Medida leve da batalha do Arcade: duelos em filhos (um por núcleo), bruto em JSON. Uso:
//   node src/tools/diag/arcade-batalha/medir.ts <saida.json> [sementes=10] [estadios=bb10] [golpes]  (golpes: CPU joga os dois lados com a Investida)
// ESCALA_OMEGA=0.7 multiplica o giro do lançador dos dois lados (força do lançamento).
// TUNING='{"chave":valor}' troca chaves de data/tuning/ (em SI) só nesta medida.
// Depois: node src/tools/diag/arcade-batalha/resumo.ts <saida.json>
import { spawn } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { availableParallelism } from 'node:os';
import type { Medida } from './duelo.ts';

const [saida = 'arcade-batalha.json', sementes = '10', estadios = 'bb10', golpes = ''] = process.argv.slice(2);
const filhos = availableParallelism();
const roda = (k: number): Promise<Medida[]> => new Promise((ok, erro) => {
  const f = spawn(
    process.execPath, [new URL('./trabalhador.ts', import.meta.url).pathname, String(k), String(filhos), sementes, estadios, golpes],
    { stdio: ['ignore', 'pipe', 'inherit'] }
  );
  const p: Buffer[] = [];
  f.stdout.on('data', (x: Buffer) => p.push(x));
  f.on('close', (c) => (c === 0 ? ok(JSON.parse(Buffer.concat(p).toString()) as Medida[]) : erro(new Error(`filho ${k}: ${c}`))));
});
const t0 = performance.now();
const tudo = (await Promise.all(Array.from({ length: filhos }, (_, k) => roda(k)))).flat();
writeFileSync(saida, JSON.stringify(tudo));
console.log(`${tudo.length} duelos em ${((performance.now() - t0) / 1000).toFixed(0)} s (${filhos} filhos) → ${saida}`);
