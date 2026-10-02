// claude---(calibrar-paralelo)
// Pool de worker_threads. `executar(tarefas)` devolve os resultados NA ORDEM das tarefas, não na da
// chegada; várias chamadas ao mesmo tempo dividem a mesma fila (FIFO). O protocolo do worker é
// receber T e responder { ok: true, r } ou { ok: false, erro }.

import { Worker } from 'node:worker_threads';

export interface Executor<T, R> {
  executar(tarefas: readonly T[]): Promise<R[]>;
  fechar(): Promise<void>;
}

type Resposta<R> = { ok: true; r: R } | { ok: false; erro: string };
interface Lote<R> { resultados: R[]; faltam: number; resolver(r: R[]): void; rejeitar(e: Error): void }
interface Item<T, R> { t: T; i: number; lote: Lote<R> }

/** Sem threads: roda cada tarefa no próprio processo, em ordem (o modo serial de referência). */
export function criarSerial<T, R>(f: (t: T) => R): Executor<T, R> {
  return { executar: async (ts) => ts.map(f), fechar: async () => {} };
}

export function criarPool<T, R>(url: URL, n: number): Executor<T, R> {
  const fila: Item<T, R>[] = [];
  const emVoo = new Map<Worker, Item<T, R>>();
  const ociosos: Worker[] = [];
  let erro: Error | null = null, fechando = false;
  const workers = Array.from({ length: Math.max(1, n) }, () => {
    const w = new Worker(url);
    w.on('message', (m: Resposta<R>) => {
      const item = emVoo.get(w)!;
      emVoo.delete(w);
      // claude---(pool-corrida) o item já saiu de emVoo: rejeitar o lote dele aqui, senão a chamada ficava
      // pendurada quando a tarefa que falha respondia depois das outras (falhar só via fila e emVoo)
      if (!m.ok) { const e = new Error(`worker: ${m.erro}`); item.lote.rejeitar(e); return falhar(e); }
      item.lote.resultados[item.i] = m.r;
      if (--item.lote.faltam === 0) item.lote.resolver(item.lote.resultados);
      ociosos.push(w);
      despachar();
    });
    w.on('error', (e) => falhar(e));
    w.on('exit', (c) => { if (!fechando) falhar(new Error(`worker saiu com código ${c}`)); });
    ociosos.push(w);
    return w;
  });

  function despachar(): void {
    while (!erro && fila.length && ociosos.length) {
      const w = ociosos.shift()!, item = fila.shift()!;
      emVoo.set(w, item);
      w.postMessage(item.t);
    }
  }
  function falhar(e: Error): void {
    if (erro) return;
    erro = e;
    for (const it of [...fila, ...emVoo.values()]) it.lote.rejeitar(e);
    fila.length = 0;
  }

  return {
    executar(ts) {
      if (erro) return Promise.reject(erro);
      if (!ts.length) return Promise.resolve([]);
      return new Promise<R[]>((resolver, rejeitar) => {
        const lote: Lote<R> = { resultados: new Array<R>(ts.length), faltam: ts.length, resolver, rejeitar };
        ts.forEach((t, i) => fila.push({ t, i, lote }));
        despachar();
      });
    },
    async fechar() { fechando = true; await Promise.all(workers.map((w) => w.terminate())); },
  };
}
