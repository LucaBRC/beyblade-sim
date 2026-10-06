// claude---(diag-fins)
// Agrega os eventos de impacto (J, aproximação, duração, frequência: para escolher v_min, J_min e Jref) e a cadeia até o
// fim (os 3 últimos eventos, a saída, o tombo).
import { p3, CAUSAS, type P3 } from './agregar.ts';
import type { Causa, Registro } from './tipos.ts';

export interface DistribuicaoEventos {
  grupo: string; batalhas: number; eventos: number;
  J: P3; Jcomp: P3; vAprox: P3; vCentros: P3; duracaoMs: P3;
  /** perda de giro de um lado num evento, em % do giro inicial dele */
  perdaPct: P3;
  /** eventos por segundo de batalha, uma amostra por batalha */
  porSegundo: P3;
  /** fração dos eventos de um tick só (duração 0) */
  umTick: number;
}

export function distribuicaoEventos(regs: readonly Registro[]): DistribuicaoEventos[] {
  const grupos = new Map<string, Registro[]>();
  for (const r of regs) for (const g of [`estadio:${r.estadio}`, 'todos']) grupos.set(g, [...(grupos.get(g) ?? []), r]);
  return [...grupos.entries()].map(([grupo, rs]) => {
    const evs = rs.flatMap((r) => r.eventos.map((e) => ({ e, r })));
    return {
      grupo, batalhas: rs.length, eventos: evs.length,
      J: p3(evs.map((x) => x.e.J)), Jcomp: p3(evs.map((x) => x.e.Jcomp)), vAprox: p3(evs.map((x) => x.e.vAprox)), vCentros: p3(evs.map((x) => x.e.vCentros)),
      duracaoMs: p3(evs.map((x) => (x.e.t1 - x.e.t0) * 1000)),
      perdaPct: p3(evs.flatMap(({ e, r }) => e.perda.map((p, i) => (100 * p) / (r.lado[i]!.inicial || 1)))),
      porSegundo: p3(rs.filter((r) => r.tempo > 0).map((r) => r.eventos.length / r.tempo)),
      umTick: evs.length ? evs.filter((x) => x.e.t1 === x.e.t0).length / evs.length : NaN,
    };
  }).sort((a, b) => a.grupo.localeCompare(b.grupo));
}

export interface CadeiaPorCausa {
  causa: Causa; n: number;
  /** posição 1 = o último evento antes do fim, 2 = o penúltimo, 3 = o antepenúltimo */
  eventos: { posicao: number; n: number; J: P3; vAprox: P3; vCentros: P3; antesDoFim: P3; raioMax: P3 }[];
}

export function cadeiaPorCausa(regs: readonly Registro[]): CadeiaPorCausa[] {
  return CAUSAS.map((causa) => {
    const rs = regs.filter((r) => r.causa === causa);
    return {
      causa, n: rs.length,
      eventos: [1, 2, 3].map((pos) => {
        const es = rs.flatMap((r) => { const e = r.cadeia[r.cadeia.length - pos]; return e ? [{ e, r }] : []; });
        return {
          posicao: pos, n: es.length, J: p3(es.map((x) => x.e.J)), vAprox: p3(es.map((x) => x.e.vAprox)), vCentros: p3(es.map((x) => x.e.vCentros)),
          antesDoFim: p3(es.map((x) => x.r.tempo - x.e.t1)), raioMax: p3(es.map((x) => Math.max(...x.e.raios))),
        };
      }),
    };
  }).filter((c) => c.n > 0);
}

export interface FinsDetalhe {
  saidas: {
    n: number; velocidade: P3; velHoriz: P3; J: P3; desde: P3; raio: P3; porSaida: number; porCima: number; antes1s5DoChoque: number; semChoque: number
  };
  paradas: { causa: Causa; n: number; inclinacaoGraus: P3; giro: P3; giroFracao: P3 }[];
}

export function finsDetalhe(regs: readonly Registro[]): FinsDetalhe {
  const ro = regs.filter((r) => r.saida);
  const s = ro.map((r) => r.saida!);
  return {
    saidas: {
      n: s.length, velocidade: p3(s.map((x) => x.velocidade)), velHoriz: p3(s.map((x) => x.velHoriz)), J: p3(s.map((x) => x.J)),
      desde: p3(s.map((x) => x.desde)),
      raio: p3(s.map((x) => x.raio)), porSaida: s.filter((x) => x.saidaIdx !== null).length, porCima: s.filter((x) => x.saidaIdx === null).length,
      antes1s5DoChoque: ro.filter((r) => r.primeiroChoque !== null && r.tempo - r.primeiroChoque <= 1.5).length,
      semChoque: ro.filter((r) => r.primeiroChoque === null).length,
    },
    paradas: (['sleep-out', 'tombo'] as const).map((causa) => {
      const ps = regs.filter((r) => r.causa === causa && r.parada).map((r) => r.parada!);
      return {
        causa, n: ps.length, inclinacaoGraus: p3(ps.map((x) => x.inclinacaoGraus)), giro: p3(ps.map((x) => x.giro)), giroFracao: p3(ps.map((x) => x.giroFracao))
      };
    }),
  };
}
