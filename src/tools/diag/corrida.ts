// claude---(diag-rf)
// A corrida rastreada: o mesmo mundo e o mesmo lançamento do rodarSolo (lado 0, perturbação da semente),
// com rastrearTick na janela [de, ate) em ticks. No fim confere o hash do mundo contra um rodarSolo puro:
// se não bate, o diagnóstico não mediu a corrida que a fidelidade mede.

import type { Bancada } from '../bancada/duelo.ts';
import { rodarSolo } from '../bancada/duelo.ts';
import { lancamento, perturbar } from '../bancada/lancamentos.ts';
import { criarPrng } from '../../core/prng.ts';
import type { LaunchParams } from '../../sim/comandos.ts';
import { criarMundo, enfileirar, passo, hashMundo, DT } from '../../sim/mundo.ts';
import type { Mundo } from '../../sim/mundo.ts';
import { rastrearTick } from './rastro.ts';
import type { Tick } from './rastro.ts';

export interface Corrida {
  readonly ticks: Tick[];
  readonly mundo: Mundo;
  /** o hash do mundo no fim é o de um rodarSolo com o mesmo teto */
  readonly mesmoHash: boolean;
}

/** centro15: o lançamento do comportamento 12 (do centro, 15°, parado), com a perturbação da semente. */
export function rastrearSolo(banc: Bancada, bey: string, semente: number, de: number, ate: number, centro15 = false): Corrida {
  const spec = banc.spec(bey);
  const mundo = criarMundo({ chao: banc.chao, beys: [spec], semente, materiais: banc.materiais, arena: banc.arena });
  const base: LaunchParams = centro15
    ? { x: 0, z: 0, inclinacao: (15 * Math.PI) / 180, direcao: 0, velocidade: 0, omega: banc.omegaLancador, alturaQueda: 0.01 }
    : lancamento(spec, 0, 'normal', banc.omegaLancador);
  const params = perturbar(base, criarPrng(semente));
  enfileirar(mundo, { tick: 0, tipo: 'lancar', corpo: 0, params });
  const c = mundo.corpos[0]!;
  const ticks: Tick[] = [];
  while (mundo.tick < ate && (mundo.tick === 0 || c.ativo)) {
    if (mundo.tick < de) passo(mundo);
    else ticks.push(rastrearTick(mundo, banc.arena));
  }
  const referencia = rodarSolo(banc, bey, semente, { tetoSegundos: ate * DT, ...(centro15 ? { params } : {}) });
  return { ticks, mundo, mesmoHash: hashMundo(referencia.mundo) === hashMundo(mundo) };
}
