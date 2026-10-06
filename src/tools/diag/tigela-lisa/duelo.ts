// claude---(tigela-lisa)
// Um duelo pelo caminho da batalha ao vivo (novaRodada + avancar), física pura ou Arcade, e o chão sob cada bey na tigela: a
// normal do chão no ponto do centro de massa (a ponta fica a ≤ 1,4 mm dele) a cada tick, o salto dela de um tick ao outro
// (|Δn|, |Δ²n|) e o desvio da inclinação em relação à média móvel de 21 ticks. Só leitura: nada aqui muda regra, dado ou o sim.
import { ARCADE_NEUTRO } from '../../../content/compilar-arcade.ts';
import { DT } from '../../../sim/mundo.ts';
import { amostrarChao } from '../../../sim/chao.ts';
import { avancar, type Contexto } from '../../visao/batalha.ts';
import { novaRodada } from '../../visao/batalha.ts';

export const TETO_S = 75;
/** a tigela fora da Tornado Ridge (122,5–142 mm: o ressalto é o mesmo nos dois estádios): r em mm */
export const FAIXAS_MM: readonly (readonly [number, number])[] = [[97, 120], [145, 157]];
const JANELA = 21;

export interface Medida {
  readonly estadio: string; readonly modo: 'fisica' | 'arcade'; readonly a: string; readonly b: string; readonly semente: number;
  readonly fim: string; readonly duracao: number;
  /** o fato `saiu`: corpo, índice da saída (null = por cima da parede) e raio (mm) no último tick */
  readonly saida: { readonly corpo: number; readonly idx: number | null; readonly raioMm: number } | null;
  /** ticks de cada bey dentro das faixas da tigela, e as estatísticas do salto da normal nelas */
  readonly nBanda: number;
  readonly dn1: { readonly p50: number; readonly p99: number; readonly max: number };
  readonly dn2: { readonly p50: number; readonly p99: number; readonly max: number };
  /** soma dos quadrados e número de amostras do resíduo da inclinação (rad) contra a média móvel de 21 ticks */
  readonly res2: number; readonly nRes: number;
}

const q = (v: number[], p: number): number => {
  if (!v.length) return NaN; const s = Float64Array.from(v).sort(); return s[Math.min(s.length - 1, Math.floor(p * s.length))]!;
};
const resumir = (v: number[]) => ({ p50: q(v, 0.5), p99: q(v, 0.99), max: v.length ? Math.max(...v.slice(0, 1e6)) : NaN });
const naBanda = (rMm: number): boolean => FAIXAS_MM.some(([a, b]) => rMm >= a && rMm <= b);

export function medirDuelo(ctx: Contexto, modo: 'fisica' | 'arcade', a: string, b: string, estadio: string, semente: number): Medida {
  const r = novaRodada(ctx, a, b, semente, modo === 'fisica' ? ARCADE_NEUTRO : undefined);
  const teto = TETO_S / DT, s = { altura: 0, nx: 0, ny: 1, nz: 0 };
  const dn1: number[] = [], dn2: number[] = [], seqs: number[][] = [[], []];
  const nAnt: ([number, number, number] | null)[] = [null, null], nAnt2: ([number, number, number] | null)[] = [null, null];
  let nBanda = 0, res2 = 0, nRes = 0;
  const fechar = (i: number): void => { // residuo de uma corrida contínua na tigela contra a média móvel centrada de 21
    const t = seqs[i]!;
    if (t.length >= JANELA) for (let k = JANELA >> 1; k < t.length - (JANELA >> 1); k++) {
      let m = 0; for (let j = k - (JANELA >> 1); j <= k + (JANELA >> 1); j++) m += t[j]!;
      res2 += (t[k]! - m / JANELA) ** 2; nRes++;
    }
    seqs[i] = [];
  };
  while (!r.resultado && r.mundo.tick < teto) {
    avancar(r, ctx);
    r.mundo.corpos.forEach((c, i) => {
      const rMm = Math.sqrt(c.p.x * c.p.x + c.p.z * c.p.z) * 1000;
      if (!naBanda(rMm)) { nAnt[i] = null; nAnt2[i] = null; fechar(i); return; }
      amostrarChao(ctx.chao, c.p.x, c.p.z, s);
      const n: [number, number, number] = [s.nx, s.ny, s.nz], p1 = nAnt[i] ?? null, p2 = nAnt2[i] ?? null;
      nBanda++;
      if (p1) dn1.push(Math.hypot(n[0] - p1[0], n[1] - p1[1], n[2] - p1[2]));
      if (p1 && p2) dn2.push(Math.hypot(n[0] - 2 * p1[0] + p2[0], n[1] - 2 * p1[1] + p2[1], n[2] - 2 * p1[2] + p2[2]));
      nAnt2[i] = p1; nAnt[i] = n;
      seqs[i]!.push(Math.acos(Math.min(1, n[1])));
    });
  }
  [0, 1].forEach(fechar);
  const res = r.resultado, saiu = r.fatos.find((f) => f.tipo === 'saiu');
  const c = saiu?.tipo === 'saiu' ? r.mundo.corpos[saiu.corpo]! : null;
  return {
    estadio, modo, a, b, semente, fim: res ? res.finalizacao : 'teto', duracao: res ? res.tick * DT : TETO_S,
    saida: saiu?.tipo === 'saiu' && c ? { corpo: saiu.corpo, idx: saiu.saida, raioMm: Math.sqrt(c.p.x * c.p.x + c.p.z * c.p.z) * 1000 } : null,
    nBanda, dn1: resumir(dn1), dn2: resumir(dn2), res2, nRes,
  };
}
