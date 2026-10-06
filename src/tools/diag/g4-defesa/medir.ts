// claude---(g4-defesa)
// Medida da trilha g4-defesa, em filhos (um por núcleo). Pela fila: npm run medir -- diag:g4-defesa -- --saida <json> [opções]
//   --variantes base,a,b,...   (ids de variantes.ts)      --pares L1 | P3 | P9 (pares.ts)
//   --sementes 10   --teto 30 (s de sim)   --filhos N (padrão: um por núcleo)   --saida <arquivo.json>
// Imprime o CPU total gasto (soma dos filhos). Depois: node src/tools/diag/g4-defesa/resumo.ts <json...>
import { spawn } from 'node:child_process';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { availableParallelism, tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { PARES } from './pares.ts';
import type { DueloG4, Job } from './trabalhador.ts';

const args = process.argv.slice(2);
const opcao = (n: string, p: string): string => { const i = args.indexOf(`--${n}`); return i >= 0 ? args[i + 1]! : p; };
const variantes = opcao('variantes', 'base').split(','), pares = PARES[opcao('pares', 'L1')];
const sementes = Number(opcao('sementes', '10')), teto = Number(opcao('teto', '30')), saida = opcao('saida', 'g4-defesa.json');
if (!pares) throw new Error(`pares? ${Object.keys(PARES).join(', ')}`);
const jobs: Job[] = [];
for (const variante of variantes) for (const [defesa, stamina] of pares) for (let s = 1; s <= sementes; s++) jobs.push(
  { variante, defesa, stamina, semente: s * 7919, teto }
);
const arq = join(mkdtempSync(join(tmpdir(), 'g4-')), 'jobs.json');
writeFileSync(arq, JSON.stringify(jobs));
const filhos = Math.min(Number(opcao('filhos', String(availableParallelism()))), jobs.length);
const roda = (k: number): Promise<{ duelos: DueloG4[]; cpuS: number }> => new Promise((ok, erro) => {
  const f = spawn(
    process.execPath, [fileURLToPath(new URL('./trabalhador.ts', import.meta.url)), String(k), String(filhos), arq], { stdio: ['ignore', 'pipe', 'inherit'] }
  );
  const p: Buffer[] = [];
  f.stdout.on('data', (x: Buffer) => p.push(x));
  f.on('close', (c) => (c === 0 ? ok(JSON.parse(Buffer.concat(p).toString())) : erro(new Error(`filho ${k}: ${c}`))));
});
const t0 = performance.now();
const rs = await Promise.all(Array.from({ length: filhos }, (_, k) => roda(k)));
const duelos = rs.flatMap((r) => r.duelos), cpu = rs.reduce((a, r) => a + r.cpuS, 0);
writeFileSync(saida, JSON.stringify({ variantes, pares, sementes, teto, cpuS: cpu, duelos }));
console.log(
  `${duelos.length} duelos em ${((performance.now() - t0) / 1000).toFixed(0)} s de parede (${filhos} filhos), CPU dos duelos ${cpu.toFixed(0)} s → ${saida}`
);
