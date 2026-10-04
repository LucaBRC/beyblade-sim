// claude---(atributos-v3)
// Uma execução, até 30 min somados de CPU e <600 s de relógio. Não grava fora desta worktree.
import { Worker } from 'node:worker_threads';
import { writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { carregarDadosNode } from '../../node/carregar-dados.ts';
import { paresDoEscopo } from '../confrontos/pares.ts';
import { relatorio } from './relatorio.ts';
import type { LinhaV3 } from './trabalhador.ts';

const dados = await carregarDadosNode(), pares = paresDoEscopo(dados, 'referencia');
const sha = execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
const sujo = execFileSync('git', ['status', '--porcelain'], { encoding: 'utf8' }).trim().length > 0;
const carimbo = sha + (sujo ? '*' : ''), inicio = performance.now(), cpu0 = process.cpuUsage();
const cpu = () => { const c = process.cpuUsage(cpu0); return (c.user + c.system) / 1e6; };
let rng = 20261004;
for (let i = pares.length - 1; i > 0; i--) {
  rng = (Math.imul(rng, 1664525) + 1013904223) >>> 0;
  const j = rng % (i + 1); [pares[i], pares[j]] = [pares[j]!, pares[i]!];
}
const parar = new SharedArrayBuffer(4), sinal = new Int32Array(parar), linhas: LinhaV3[] = [];
let duelos = 0;
const monitor = setInterval(() => {
  if (cpu() >= 1780 || performance.now() - inicio >= 580000) Atomics.store(sinal, 0, 1);
  console.log(`${linhas.length / 4}/261 pares completos nas quatro versões; CPU ${cpu().toFixed(0)} s`);
}, 10000);
try {
  await Promise.all(Array.from({ length: 4 }, (_, i) => new Promise<void>((ok, erro) => {
    const w = new Worker(new URL('./trabalhador.ts', import.meta.url), { workerData: { parar, pares: pares.filter((_, j) => j % 4 === i) } });
    w.on('message', (m: { linhas?: LinhaV3[]; duelos?: number }) => { if (m.linhas) linhas.push(...m.linhas); duelos += m.duelos ?? 0; });
    w.on('error', erro); w.on('exit', (c) => c === 0 ? ok() : erro(new Error(`trabalhador ${i}: ${c}`)));
  })));
} finally { clearInterval(monitor); Atomics.store(sinal, 0, 1); }
const segundos = (performance.now() - inicio) / 1000, cpuS = cpu();
const base = 'docs/agentes/nuvem/atributos-v3-resultado';
writeFileSync(`${base}.json`, JSON.stringify({ carimbo, cpuS, segundos, duelos, linhas }));
writeFileSync(`${base}.md`, relatorio(dados, linhas, carimbo, cpuS, segundos, duelos));
console.log(`${base}.md: ${linhas.length / 4}/261 pares, CPU ${cpuS.toFixed(1)} s, relógio ${segundos.toFixed(1)} s`);
