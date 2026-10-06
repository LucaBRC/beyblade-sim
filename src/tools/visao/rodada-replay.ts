// claude---(replay-tela)
// A gravação da rodada da tela: o estado inicial já resolvido (specs efetivas, regras do Arcade, tuning inteiro, mesa, contato, dt, semente) e
// um hash a cada HASH_A_CADA ticks. Os comandos não se copiam enquanto a rodada roda: a fila do mundo guarda todos (o lançamento, os golpes e
// o impulso da CPU e do jogador, cada um com o tick). Gravar é só juntar tudo, sem rodar nada. O `rodarReplay` reproduz esse replay pelo
// mesmo montador do mundo e o hash bate tick a tick com a rodada (tests/tools/replay-tela.test.ts).
import type { ArcadeDaBatalha } from '../../content/compilar-arcade.ts';
import { hashMundo } from '../../sim/mundo.ts';
import { HASH_A_CADA, soleiraDoReplay } from '../replay.ts';
import type { Replay } from '../replay.ts';
import type { Contexto, Rodada } from './batalha.ts';
import type { BeySpec } from '../../sim/bey-spec.ts';
import type { Mundo } from '../../sim/mundo.ts';

export const VERSAO_REPLAY_TELA = 2;

/** O que a rodada guarda para virar replay: a entrada já resolvida e os hashes até agora. */
export interface Gravacao {
  readonly entrada: Omit<Replay, 'comandos' | 'ticks' | 'hashes'>;
  readonly hashes: { tick: number; hash: string }[];
}

/** Chamado na criação da rodada, com tudo já resolvido (o `arcade` depois dos atributos e do ajuste do dono). */
export function criarGravacao(
  ctx: Contexto, ids: readonly [string, string], modos: readonly [string?, string?], arcade: ArcadeDaBatalha, specs: readonly [BeySpec, BeySpec], mundo: Mundo,
  semente: number,
): Gravacao {
  const tuning = { ...ctx.dados.tuning }; // cópia: o painel F troca o objeto, mas ninguém pode mexer no que a rodada usou
  const estadio = ctx.estadio ?? 'bb10';
  return {
    entrada: {
      versao: VERSAO_REPLAY_TELA, beys: [...ids], modos: [modos[0] ?? null, modos[1] ?? null], estadio, semente,
      specs: [...specs], arcade, tuning, contato: { ...mundo.contato }, dt: mundo.dt,
      // claude---(hash-mesa-fila)
      ...(ctx.lab ? { lab: ctx.lab } : {}), ...(ctx.mesa && !ctx.lab ? { mesa: ctx.mesa } : {}),
      ...(ctx.arena.cristaSegura && !ctx.lab ? { cristaSegura: true as const } : {}),
      ...(ctx.lab ? {} : soleiraDoReplay(estadio, { ...ctx.dados, tuning })),
    },
    hashes: [],
  };
}

/** Depois de cada tick: guarda o hash nos múltiplos de HASH_A_CADA (custa nada perto do passo). */
export function registrarHash(r: Rodada): void {
  if (r.gravacao && r.mundo.tick % HASH_A_CADA === 0) r.gravacao.hashes.push({ tick: r.mundo.tick, hash: hashMundo(r.mundo) });
}

/** O replay da rodada até agora (o tick atual do mundo é o último), ou null se a rodada não nasceu com gravação. */
export function replayDaRodada(r: Rodada): Replay | null {
  const g = r.gravacao;
  if (!g) return null;
  const { mundo } = r, hashes = [...g.hashes];
  if (mundo.tick > 0 && mundo.tick % HASH_A_CADA !== 0) hashes.push({ tick: mundo.tick, hash: hashMundo(mundo) });
  return { ...g.entrada, comandos: [...mundo.fila], ticks: mundo.tick, hashes };
}

/** `rodada-<a>-<b>-s<semente>-t<ticks>.json`: o mesmo nome para a mesma rodada no mesmo tick. */
export function nomeDoReplay(rep: Replay): string {
  return `rodada-${rep.beys.join('-')}-s${rep.semente}-t${rep.ticks}.json`.replace(/[^A-Za-z0-9._-]/g, '_');
}
