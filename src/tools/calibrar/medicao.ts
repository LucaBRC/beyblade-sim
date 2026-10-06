// claude---(calibrar-paralelo)
// Medidas e perda de cada bey. Cada medida (3 sementes) vira 3 tarefas para o executor, que as roda
// em paralelo; o cache por bey guarda a PROMESSA, então duas avaliações simultâneas do mesmo ponto
// dividem a mesma medida.
// claude---(calibrar-pontas) o tempo solo é a MEDIANA das sementes (uma semente caótica não arrasta a medida) e o
// auto-KO é a TAXA (fração das sementes), para o peso não depender de quantas sementes há.

import { DT, GIRO_MINIMO } from '../../sim/mundo.ts';
import { ALVOS, PESO_AUTO_KO, SEMENTES } from './alvos.ts';
import { perdaFaixa } from './busca.ts';
import type { Executor } from './pool.ts';
import { mediana } from './estatistica.ts';
import type { Fato } from '../../sim/comandos.ts';
import type { Saida, Tarefa } from './tarefa.ts';

/** tempoSolo: mediana das sementes, s · autoKO: fração das sementes em que o bey se eliminou sozinho, 0 a 1 */
export interface Medidas { tempoSolo: number; autoKO: number; fins: string[]; tempos: number[] /* claude---(calibrador-centro) o tempo de cada semente, s: dá o IC */ }

/**
 * claude---(calibrar-pontas) Giro acima do qual "tombou" é eliminação, rad/s: 4 × o GIRO_MINIMO do sim (5 rad/s, abaixo
 * dele é "sem-giro"). Medida de 05-10-2026 (10 sementes, calibração da opção B): quem deita no fim do giro tomba com
 * 15–16 rad/s (Flame Byxis, aos ~160 s); os tombos cedo (xf, x-d, hf, wf, r2f, aos 7–14 s) com 29–107 rad/s.
 */
export const GIRO_TOMBO_KO = 4 * GIRO_MINIMO;

/** O bey se eliminou sozinho: saiu do estádio, ou tombou ainda girando (acima de GIRO_TOMBO_KO); deitar no fim do giro não conta. */
export const autoKO = (fim: Fato | null, giroFinal: number): boolean =>
  fim?.tipo === 'saiu' || (fim?.tipo === 'parou' && fim.motivo === 'tombou' && giroFinal > GIRO_TOMBO_KO);
export type Tuning = Record<string, number>;

export function criarMedidor(
  exec: Executor<Tarefa, Saida>,
  chaves: readonly string[],
  move: (chave: string, bey: string) => boolean,
  tetoSegundos: number,
) {
  const cache = new Map<string, Promise<Medidas>>();

  function medir(bey: string, tuning: Tuning, sementes: readonly number[] = SEMENTES): Promise<Medidas> { // claude---(calibrador-centro) a 2ª amostra usa outras sementes
    const k = bey + JSON.stringify(chaves.filter((c) => move(c, bey)).map((c) => tuning[c])) + sementes.join(',');
    const pronto = cache.get(k);
    if (pronto) return pronto;
    const tarefas = sementes.map((semente): Tarefa => ({ bey, semente, tuning, tetoSegundos }));
    const p = exec.executar(tarefas).then((fins): Medidas => ({
      tempoSolo: mediana(fins.map((f) => f.ticks * DT)), // claude---(calibrar-pontas)
      tempos: fins.map((f) => f.ticks * DT), // claude---(calibrador-centro)
      autoKO: fins.filter((f) => autoKO(f.fim, f.giroFinal)).length / fins.length, // claude---(calibrar-pontas)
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

/** claude---(calibrar-pontas) chaves do arquivo gerado: as de hoje que a busca não toca (mesmo valor), depois as buscadas */
export function chavesGravadas(atuais: readonly string[], buscadas: readonly string[]): string[] {
  return [...atuais.filter((c) => !buscadas.includes(c)), ...buscadas];
}
