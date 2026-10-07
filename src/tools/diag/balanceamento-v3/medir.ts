// claude---(balanceamento-v3)
// Uma configuração por execução (cada uma cabe nos 600 s de relógio com 4 filhos):
//   node src/tools/diag/balanceamento-v3/medir.ts --nome base --recuo 0 --inclinacao 0 --elastico 0 --teto 0.1 [--triagem] [--sementes 6] [--cpu 1200]
// claude---(atributos-v4) --tuning chave=valor,... (só chaves do catálogo; vale por cima das 4 do equilíbrio), ex.: --tuning arcade.atributos.modelo=2
// Grava docs/medidas/balanceamento-v3/<nome>.json (carimbo, CPU, relógio e um registro por duelo). Duelo cortado pelo orçamento não conta.
import { Worker } from 'node:worker_threads';
import { mkdirSync, writeFileSync } from 'node:fs';
import { carimbar, rotulo } from '../../carimbo/carimbo.ts';
import { PARES_COMPLETO, PARES_TRIAGEM } from './pares.ts';
import type { Duelo } from './trabalhador.ts';
import { carregarDadosNode } from '../../node/carregar-dados.ts'; // claude---(atributos-v4) a guarda do --tuning
import { compilarArcade } from '../../../content/compilar-arcade.ts';
import { listarParametros } from '../../../content/parametros.ts';
import { lerTuning } from '../choque-v4/segmentar.ts';

const args = process.argv.slice(2);
const opcao = (n: string, p: string): string => { const i = args.indexOf(`--${n}`); return i >= 0 ? args[i + 1]! : p; };
const nome = opcao('nome', 'base'), recuo = Number(opcao('recuo', '0')), inclinacao = Number(opcao('inclinacao', '0')),
elastico = Number(opcao('elastico', '0')), teto = Number(opcao('teto', '0.1'));
const triagem = args.includes('--triagem'), sementes = Number(opcao('sementes', triagem ? '2' : '6')), tetoCpu = Number(opcao('cpu', '1200')), filhos = 4;
const dados = await carregarDadosNode(), tuning = lerTuning(opcao('tuning', ''), listarParametros(dados).map((p) => p.chave)); // claude---(atributos-v4)
const regrasV4 = 'v4' in compilarArcade({ ...dados, tuning: { ...dados.tuning, ...tuning } }).regras;
const pares = triagem ? PARES_TRIAGEM : PARES_COMPLETO, carimbo = carimbar(), t0 = performance.now(), c0 = process.cpuUsage();
const cpu = () => { const c = process.cpuUsage(c0); return (c.user + c.system) / 1e6; };
const parar = new SharedArrayBuffer(4), sinal = new Int32Array(parar), duelos: Duelo[] = [];
const monitor = setInterval(() => { if (cpu() >= tetoCpu || performance.now() - t0 >= 560000) Atomics.store(sinal, 0, 1); }, 2000);
await Promise.all(Array.from({ length: filhos }, (_, k) => new Promise<void>((ok, erro) => {
  const w = new Worker(
    new URL('./trabalhador.ts', import.meta.url),
    { workerData: { pares: pares.filter((_, j) => j % filhos === k), parar, recuo, inclinacao, elastico, teto, sementes, tuning } }
  );
  w.on('message', (m: { duelos: Duelo[] }) => duelos.push(...m.duelos));
  w.on('error', erro); w.on('exit', (c) => (c === 0 ? ok() : erro(new Error(`filho ${k}: ${c}`))));
})));
clearInterval(monitor);
const cortado = Atomics.load(sinal, 0) === 1;
mkdirSync('docs/medidas/balanceamento-v3', { recursive: true });
const saida = {
  nome, carimbo, tuning, regrasV4, recuo, inclinacao, elastico, teto, triagem, sementes, pares: pares.length, cpuS: cpu(),
  relogioS: (performance.now() - t0) / 1000, cortado,
  duelos
};
writeFileSync(`docs/medidas/balanceamento-v3/${nome}.json`, JSON.stringify(saida));
console.log(
  `[${rotulo(carimbo)}] ${nome}: ${duelos.length}/${pares.length * sementes} duelos, CPU ${cpu().toFixed(0)} s, relógio ${saida.relogioS.toFixed(0)} s${
    cortado ? ' (CORTADO pelo orçamento)' : ''
  }`
);
