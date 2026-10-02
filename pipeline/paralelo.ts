// claude---(massa-aberta)
// Roda uma lista de tarefas em worker_threads e devolve os resultados NA ORDEM da lista (não na da chegada).
// Protocolo do worker: recebe a tarefa e responde { ok: true, r } ou { ok: false, erro }. n = 0 não existe aqui:
// o chamador roda serial com a própria função.
import { Worker } from 'node:worker_threads';

type Resposta<R> = { ok: true; r: R } | { ok: false; erro: string };

export function mapaParalelo<T, R>(url: URL, tarefas: readonly T[], n: number): Promise<R[]> {
  const resultados = new Array<R>(tarefas.length);
  return new Promise<R[]>((resolver, rejeitar) => {
    if (tarefas.length === 0) return resolver(resultados);
    let proxima = 0, faltam = tarefas.length, terminou = false;
    const workers: Worker[] = [];
    const encerrar = (erro?: Error): void => {
      if (terminou) return;
      terminou = true;
      void Promise.all(workers.map((w) => w.terminate())).then(() => (erro ? rejeitar(erro) : resolver(resultados)));
    };
    for (let k = 0; k < Math.min(Math.max(1, n), tarefas.length); k++) {
      const w = new Worker(url);
      let atual = -1;
      const enviar = (): void => {
        if (proxima < tarefas.length) { atual = proxima++; w.postMessage(tarefas[atual]); }
      };
      w.on('message', (m: Resposta<R>) => {
        if (!m.ok) return encerrar(new Error(`worker: ${m.erro}`));
        resultados[atual] = m.r;
        if (--faltam === 0) return encerrar();
        enviar();
      });
      w.on('error', (e) => encerrar(e));
      workers.push(w);
      enviar();
    }
  });
}
