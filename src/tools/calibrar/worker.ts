// claude---(calibrar-paralelo)
// Worker da calibração: carrega os dados uma vez e responde a cada Tarefa com { ok, r } ou { ok, erro }.

import { parentPort } from 'node:worker_threads';
import { carregarDadosNode } from '../node/carregar-dados.ts';
import { executarTarefa } from './tarefa.ts';
import type { Tarefa } from './tarefa.ts';

const dados = await carregarDadosNode();
if (dados.erros.length) throw new Error(dados.erros.join('\n'));
const porta = parentPort!;
porta.on('message', (t: Tarefa) => {
  try {
    porta.postMessage({ ok: true, r: executarTarefa(dados, t) });
  } catch (e) {
    porta.postMessage({ ok: false, erro: e instanceof Error ? (e.stack ?? e.message) : String(e) });
  }
});
