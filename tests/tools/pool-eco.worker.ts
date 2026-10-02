// claude---(calibrar-paralelo) worker de teste do pool: espera `ms` e devolve n × 2
import { parentPort } from 'node:worker_threads';

parentPort!.on('message', (t: { n: number; ms: number; falha?: boolean }) => {
  Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, t.ms);
  parentPort!.postMessage(t.falha ? { ok: false, erro: `falhou ${t.n}` } : { ok: true, r: t.n * 2 });
});
