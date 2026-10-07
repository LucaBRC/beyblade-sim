// claude---(atributos-v4)
// A segurança do piso proporcional (spec rascunhos/relatorios/balanceamento-v4.md §3.1b; Crivo, 07-10, depois da medida do piso): o fMin sai daqui, nunca
// da M2. A penetração não responde ao teto (o corrigirPosicoes, src/sim/impulsos.ts, separa os corpos na POSIÇÃO a cada tick); o teto baixo age na
// VELOCIDADE. As métricas que decidem (fixadas pelo Crivo antes da conta):
// - aproximação que sobra: em cada tick com impulso no par, o v_ap DEPOIS do solver (o vAproximacao das velocidades e posições do fim do tick);
//   a fração > 0 e o p99 (m/s). Um teto que segura deixa ≤ 0;
// - projeção por impacto: a soma, nos ticks do impacto, do deslocamento relativo que o corrigirPosicoes aplica ao par, BETA·(profundidade − FOLGA)
//   nos contatos bey × bey rígidos (mm): a separação que foi "teletransporte", não troca de momento.
// Critério: o menor fMin com o p99 de cada uma ≤ o maior p99 por semente da referência (piso = 0, mesmo commit). Controle: as duas têm de disparar com 5 N.
// Informação: a penetração (máx/p99), o "atravessou" (centros < o maior raio de roda) e o ring-out. Só lê números.
import type { Vec3 } from '../../../core/vec3.ts';
import { BETA, FOLGA } from '../../../sim/preparar.ts';

/** o que o trabalhador grava por rodada (par, semente) */
export interface Rodada {
  readonly par: number; readonly semente: number;
  /** mm: as profundidades bey × bey > 0 de todos os ticks (informação) */
  readonly profs: readonly number[];
  /** m/s: o v_ap depois do solver em cada tick com impulso no par */
  readonly vDepois?: readonly number[];
  readonly ringOut: boolean;
  /** s: o fim da rodada; ausente se os segundos da medida a cortaram (abertura-tombo.ts, a A2) */
  readonly tFim?: number;
}

interface ContatoLido { readonly b?: unknown; readonly correcaoNaPosicao?: unknown; readonly macio?: unknown; readonly profundidade: number }

/** mm: as profundidades bey × bey que corrigem posição (o mesmo filtro do penetracao.ts) */
export function penetracoes(contatos: readonly ContatoLido[]): number[] {
  const mm: number[] = [];
  for (const k of contatos) if (k.b && k.correcaoNaPosicao && k.profundidade > 0) mm.push(k.profundidade * 1000);
  return mm;
}

/** mm: o deslocamento relativo que o corrigirPosicoes aplica aos pares bey × bey neste tick (a mesma conta e o mesmo filtro dele) */
export function projecaoDoTick(corrigir: readonly ContatoLido[]): number {
  let s = 0;
  for (const k of corrigir) if (k.b && k.correcaoNaPosicao && !k.macio && k.profundidade > FOLGA) s += BETA * (k.profundidade - FOLGA) * 1000;
  return s;
}

/** uma roda passou do centro da outra: a distância horizontal dos centros < o maior raio de roda */
export function cruzou(pa: Vec3, pb: Vec3, ra: number, rb: number): boolean {
  const dx = pa.x - pb.x, dz = pa.z - pb.z, r = ra > rb ? ra : rb;
  return dx * dx + dz * dz < r * r;
}

const quantil = (x: readonly number[], f: number): number => {
  if (!x.length) return 0;
  const s = [...x].sort((a, b) => a - b);
  return s[Math.floor(f * (s.length - 1))] as number;
};
/** o maior (0 sem nenhum): o p99 da aproximação que sobra pode ser negativo, e isso é informação */
const maior = (x: readonly number[]): number => (x.length ? x.reduce((a, b) => (b > a ? b : a)) : 0);
/** o maior p99 entre as sementes */
const p99PorSemente = <T>(xs: readonly T[], semente: (x: T) => number, valores: (x: T) => readonly number[]): number =>
  maior([...new Set(xs.map(semente))].map((s) => quantil(xs.filter((x) => semente(x) === s).flatMap(valores), 0.99)));

/** por impacto, o que a segurança lê */
export interface ImpactoSeguro { readonly semente: number; readonly atravessou?: boolean; readonly projecao?: number }

export interface Seguranca {
  /** m/s: a aproximação que sobra depois do solver nos ticks com impulso */
  readonly fracVDepois: number; readonly vDepoisP99: number; readonly vDepoisP99Semente: number;
  /** mm: a projeção somada por impacto */
  readonly projP99: number; readonly projP99Semente: number; readonly projMedia: number;
  /** informação */
  readonly profMax: number; readonly profP99: number; readonly atravessou: number; readonly ringOut: number;
}

export function seguranca(rodadas: readonly Rodada[], impactos: readonly ImpactoSeguro[]): Seguranca {
  const vd = rodadas.flatMap((r) => r.vDepois ?? []), pj = impactos.map((i) => i.projecao ?? 0), profs = rodadas.flatMap((r) => r.profs);
  return {
    fracVDepois: vd.filter((x) => x > 0).length / Math.max(1, vd.length), vDepoisP99: quantil(vd, 0.99),
    vDepoisP99Semente: p99PorSemente(rodadas, (r) => r.semente, (r) => r.vDepois ?? []),
    projP99: quantil(pj, 0.99), projP99Semente: p99PorSemente(impactos, (i) => i.semente, (i) => [i.projecao ?? 0]),
    projMedia: pj.reduce((a, b) => a + b, 0) / Math.max(1, pj.length),
    profMax: maior(profs), profP99: quantil(profs, 0.99), atravessou: impactos.filter((i) => i.atravessou).length,
    ringOut: rodadas.filter((r) => r.ringOut).length / Math.max(1, rodadas.length),
  };
}

/** as linhas do .md */
export const linhasSeguranca = (k: Seguranca): string[] => [
  '| segurança do piso (spec §3.1b; Crivo, 07-10: decide o p99 ≤ o maior p99 por semente da referência piso = 0 do mesmo commit) | valor |',
  '|---|--:|',
  `| aproximação que sobra depois do solver (ticks com impulso): fração > 0 | ${(100 * k.fracVDepois).toFixed(1)}% |`,
  `| aproximação que sobra: p99 / o maior p99 por semente (m/s) | ${k.vDepoisP99.toFixed(4)} / ${k.vDepoisP99Semente.toFixed(4)} |`,
  `| projeção do corrigirPosicoes por impacto: p99 / o maior p99 por semente / média (mm) | ${k.projP99.toFixed(3)} / ${k.projP99Semente.toFixed(3)}`
    + ` / ${k.projMedia.toFixed(3)} |`,
  `| informação: penetração bey × bey máx / p99 (mm) | ${k.profMax.toFixed(3)} / ${k.profP99.toFixed(3)} |`,
  `| informação: impactos que atravessaram (centros < o maior raio de roda) | ${k.atravessou} |`,
  `| informação: ring-out (fração das rodadas) | ${(100 * k.ringOut).toFixed(0)}% |`, '',
];
