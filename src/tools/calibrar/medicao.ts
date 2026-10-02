// claude---(calibrar-paralelo)
// Medidas e perda de cada bey. Cada medida (3 sementes) vira 3 tarefas para o executor, que as roda
// em paralelo; o cache por bey guarda a PROMESSA, então duas avaliações simultâneas do mesmo ponto
// dividem a mesma medida.

import { DT } from '../../sim/mundo.ts';
import { ALVOS, PESO_AUTO_KO, SEMENTES } from './alvos.ts';
import { perdaFaixa } from './busca.ts';
import type { Executor } from './pool.ts';
import type { Saida, Tarefa } from './tarefa.ts';

export interface Medidas { tempoSolo: number; autoKO: number; fins: string[] }
export type Tuning = Record<string, number>;

export function criarMedidor(
  exec: Executor<Tarefa, Saida>,
  chaves: readonly string[],
  move: (chave: string, bey: string) => boolean,
  tetoSegundos: number,
) {
  const cache = new Map<string, Promise<Medidas>>();

  function medir(bey: string, tuning: Tuning): Promise<Medidas> {
    const k = bey + JSON.stringify(chaves.filter((c) => move(c, bey)).map((c) => tuning[c]));
    const pronto = cache.get(k);
    if (pronto) return pronto;
    const tarefas = SEMENTES.map((semente): Tarefa => ({ bey, semente, tuning, tetoSegundos }));
    const p = exec.executar(tarefas).then((fins): Medidas => ({
      tempoSolo: fins.reduce((a, f) => a + f.ticks * DT, 0) / fins.length,
      autoKO: fins.filter((f) => f.fim?.tipo === 'saiu' || (f.fim?.tipo === 'parou' && f.fim.motivo === 'tombou')).length,
      fins: fins.map((f) => `${f.fim ? (f.fim.tipo === 'parou' ? f.fim.motivo : f.fim.tipo) : 'teto'} ${(f.ticks * DT).toFixed(0)}s`),
    }));
    cache.set(k, p);
    return p;
  }

  async function perda(bey: string, tuning: Tuning): Promise<number> {
    const m = await medir(bey, tuning);
    return ALVOS.filter((a) => a.bey === bey).reduce((s, a) =>
      s + (a.medida === 'autoKO' ? PESO_AUTO_KO * m.autoKO : perdaFaixa(m.tempoSolo, a.min, a.max)), 0);
  }

  /** Soma das perdas dos beys, na ordem da lista (a mesma soma da versão serial), medindo todos juntos. */
  async function perdaDe(beys: readonly string[], tuning: Tuning): Promise<number> {
    const ps = await Promise.all(beys.map((b) => perda(b, tuning)));
    return ps.reduce((s, p) => s + p, 0);
  }

  return { medir, perda, perdaDe };
}
