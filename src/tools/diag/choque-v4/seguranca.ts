// claude---(atributos-v4)
// A segurança do piso proporcional (spec rascunhos/relatorios/balanceamento-v4.md §3.1b, condição 2 do Crivo): o fMin sai daqui, nunca da M2.
// - penetração bey × bey (mm): como src/tools/diag/choque-especulativo/penetracao.ts (contatos com `b`, `correcaoNaPosicao` e profundidade > 0);
// - "atravessou": num tick do impacto, a distância horizontal dos centros < o maior raio de roda dos dois (uma roda passou do centro da outra);
// - ring-out: a fração das rodadas que acabam fora do estádio.
// Critério do fMin: penetração máx ≤ a de hoje, p99 ≤ o maior p99 por semente de hoje, atravessou ≤ o de hoje. Só lê números.
import type { Vec3 } from '../../../core/vec3.ts';

/** o que o trabalhador grava por rodada (par, semente) */
export interface Rodada {
  readonly par: number; readonly semente: number;
  /** mm: as profundidades bey × bey > 0 de todos os ticks */
  readonly profs: readonly number[];
  readonly ringOut: boolean;
}

/** mm: as profundidades bey × bey que corrigem posição (o mesmo filtro do penetracao.ts) */
export function penetracoes(contatos: readonly { readonly b?: unknown; readonly correcaoNaPosicao?: unknown; readonly profundidade: number }[]): number[] {
  const mm: number[] = [];
  for (const k of contatos) if (k.b && k.correcaoNaPosicao && k.profundidade > 0) mm.push(k.profundidade * 1000);
  return mm;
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

export interface Seguranca {
  /** mm */
  readonly profMax: number; readonly profP99: number;
  /** mm: o maior p99 entre as sementes (o espalhamento de hoje é a tolerância do critério) */
  readonly p99MaxSemente: number;
  /** impactos com algum tick cruzado */
  readonly atravessou: number;
  readonly ringOut: number;
}

export function seguranca(rodadas: readonly Rodada[], atravessou: number): Seguranca {
  const todas = rodadas.flatMap((r) => r.profs), sementes = [...new Set(rodadas.map((r) => r.semente))];
  const porSemente = sementes.map((s) => quantil(rodadas.filter((r) => r.semente === s).flatMap((r) => r.profs), 0.99));
  return {
    profMax: todas.reduce((a, b) => (b > a ? b : a), 0), profP99: quantil(todas, 0.99), p99MaxSemente: porSemente.reduce((a, b) => (b > a ? b : a), 0),
    atravessou, ringOut: rodadas.filter((r) => r.ringOut).length / Math.max(1, rodadas.length),
  };
}

/** as linhas do .md */
export const linhasSeguranca = (k: Seguranca): string[] => [
  '| segurança do piso (spec §3.1b; o critério compara com a referência piso = 0 do mesmo commit) | valor |', '|---|--:|',
  `| penetração bey × bey: máx / p99 (mm) | ${k.profMax.toFixed(3)} / ${k.profP99.toFixed(3)} |`,
  `| o maior p99 por semente (mm) | ${k.p99MaxSemente.toFixed(3)} |`,
  `| impactos que atravessaram (centros < o maior raio de roda) | ${k.atravessou} |`,
  `| ring-out (fração das rodadas) | ${(100 * k.ringOut).toFixed(0)}% |`, '',
];
