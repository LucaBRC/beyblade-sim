// claude---(massa-aberta)
// Worker do medir-malhas: recebe o id de uma fonte e responde { ok: true, r: MedidaGeometria } ou { ok: false, erro }.
import { parentPort } from 'node:worker_threads';
import { FONTES, carregarTriangulos } from './fontes.ts';
import { medirGeometria } from './geometria.ts';
import type { MedidaGeometria } from './geometria.ts';

export function medirPorId(id: string): MedidaGeometria {
  const f = FONTES.find((x) => x.id === id);
  if (!f) throw new Error(`fonte '${id}' não existe`);
  return medirGeometria(f, carregarTriangulos(f));
}

if (parentPort) {
  const porta = parentPort;
  porta.on('message', (id: string) => {
    try {
      porta.postMessage({ ok: true, r: medirPorId(id) });
    } catch (e) {
      porta.postMessage({ ok: false, erro: e instanceof Error ? (e.stack ?? e.message) : String(e) });
    }
  });
}
