// claude---(g4-defesa)
// Um duelo defesa × stamina pela rodada da tela, com o Coletor de giro (diag/fins) ligado: fim, duração, a barra de giro e o orçamento
// de perda de giro de cada lado por fonte (rad/s ÷ giro do começo). Só leitura.
import { giro } from '../../../sim/corpo.ts';
import { DT, hashMundo, inclinacao } from '../../../sim/mundo.ts';
import { avancar, type Contexto } from '../../visao/batalha.ts';
import { Coletor } from '../fins/coletor.ts';
import { FONTES } from '../fins/tipos.ts';
import { rodadaG4, type OpcoesG4 } from './rodada.ts';

export const TETO_S = 75;
export const PASSO_S = 0.5;

export interface Duelo {
  /** ids na ordem dos lados (0 = vermelho) */
  readonly ids: readonly [string, string];
  readonly semente: number;
  /** ring-out | tombou | sem giro | empate | teto */
  readonly fim: string;
  /** lado vencedor (0/1) ou null (empate, teto) */
  readonly vencedor: 0 | 1 | null;
  readonly duracao: number;
  /** barra de giro [lado0, lado1] (ω ÷ ω aos 0,2 s) a cada PASSO_S */
  readonly barra: readonly (readonly [number, number])[];
  /** s em que a barra de cada lado cai a 50% (null = não caiu) */
  readonly t50: readonly [number | null, number | null];
  /** perda por fonte ÷ giro inicial, por lado (positivo = perdeu); só as fontes com valor */
  readonly fontes: readonly Readonly<Record<string, number>>[];
  /** inclinação do eixo no fim, graus */
  readonly inclinacaoFim: readonly [number, number];
  readonly hash: string;
  readonly cpuS: number;
}

export function duelar(ctx: Contexto, ids: readonly [string, string], semente: number, op: OpcoesG4 = {}, teto = TETO_S, comColetor = true): Duelo {
  const t0 = process.cpuUsage();
  const r = rodadaG4(ctx, ids, semente, op);
  const col = comColetor ? new Coletor(2, DT, r.mundo.arcade.giroPonta) : null;
  if (col) r.mundo.observador = col;
  const nTeto = teto / DT, cada = Math.round(PASSO_S / DT);
  const barra: [number, number][] = [], t50: [number | null, number | null] = [null, null];
  let o0: [number, number] = [0, 0];
  while (!r.resultado && r.mundo.tick < nTeto) {
    avancar(r, ctx);
    const t = r.mundo.tick, w = [Math.abs(giro(r.mundo.corpos[0]!)), Math.abs(giro(r.mundo.corpos[1]!))] as const;
    if (t === 400) o0 = [w[0], w[1]];
    if (t > 400 && t % cada === 0) {
      barra.push([w[0] / (o0[0] || 1), w[1] / (o0[1] || 1)]);
      for (const k of [0, 1] as const) if (t50[k] === null && w[k] < 0.5 * o0[k]) t50[k] = t * DT;
    }
  }
  col?.encerrar();
  const res = r.resultado;
  let fim = 'teto';
  if (res) {
    const parou = r.fatos.find((f) => f.tipo === 'parou');
    fim = res.finalizacao === 'ring-out' ? 'ring-out' : res.finalizacao === 'sleep-out' ? (
      parou?.tipo === 'parou' && parou.motivo === 'tombou' ? 'tombou' : 'sem giro'
    ) : 'empate';
  }
  const fontes = [0, 1].map((i) => {
    const o = col?.orc[i], g = col?.inicial[i] || 1, saida: Record<string, number> = {};
    if (o) for (const f of FONTES) if (Math.abs(o[f]) > 1e-9) saida[f] = o[f] / g;
    return saida;
  });
  const grau = 180 / Math.PI;
  const cpu = process.cpuUsage(t0);
  return {
    ids, semente, fim, vencedor: res?.vencedor ?? null, duracao: res ? res.tick * DT : r.mundo.tick * DT, barra, t50, fontes,
    inclinacaoFim: [inclinacao(r.mundo.corpos[0]!) * grau, inclinacao(r.mundo.corpos[1]!) * grau], hash: hashMundo(r.mundo),
    cpuS: (cpu.user + cpu.system) / 1e6,
  };
}
