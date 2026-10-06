// claude---(batalha-serie-relogio)
// Antes × depois do relógio da rodada, pelos duelos medidos no caminho real (medir.ts, com ou sem TUNING arcade.partida.relogioS):
// duração da rodada, cauda ≥ 45 s e teto, fins (o 'tempo' é o relógio), viradas, e a série (reamostrada como series.ts, 8 s de pausa).
// Uso: node src/tools/diag/arcade-batalha/serie-relogio.ts <antes.json> [<depois.json> ...]
import { readFileSync } from 'node:fs';
import type { Medida } from './duelo.ts';

const PAUSA_S = 8;
const arquivos = process.argv.slice(2);
if (arquivos.length === 0) { console.error('uso: serie-relogio.ts <medida.json> [...]'); process.exit(2); }
const pct = (x: number, n: number): string => `${((100 * x) / (n || 1)).toFixed(0)}%`;
const f1 = (x: number): string => x.toFixed(1);
const q = (v: number[], p: number): number => { const s = [...v].sort((x, y) => x - y); return s[Math.min(s.length - 1, Math.floor(p * s.length))] ?? NaN; };
let sd = 12345; const rnd = (): number => { sd = (Math.imul(sd, 1664525) + 1013904223) >>> 0; return sd / 4294967296; };

/** a barra do lado 0 menos a do lado 1 no meio da rodada: o vencedor estava atrás por mais de 5 pontos = virada (a histerese do resumo.ts) */
const virou = (m: Medida): boolean => {
  if (m.vencedor === null || m.barra.length < 8) return false;
  const b = m.barra[Math.floor(0.5 * (m.barra.length - 1))]!, d = (b[0] - b[1]) * (m.vencedor === 0 ? 1 : -1);
  return d < -0.05;
};

function serie(ms: Medida[], regra: { ro: number; alvo: number }): { rodadas: number; segundos: number; favorito: number; varrida: number; relogio: number } {
  const pares = new Map<string, Medida[]>();
  ms.forEach((m) => { const k = [m.a, m.b].sort().join('|'); pares.set(k, [...(pares.get(k) ?? []), m]); });
  let n = 0, rod = 0, seg = 0, fav = 0, varr = 0, total = 0, rel = 0;
  for (const [k, lista] of pares) {
    const A = k.split('|')[0]!, lado = (m: Medida): 'A' | 'B' | null => (m.vencedor === null ? null : (m.vencedor === 0 ? m.a : m.b) === A ? 'A' : 'B');
    const favA = lista.filter((m) => lado(m) === 'A').length >= lista.filter((m) => lado(m) === 'B').length;
    for (let i = 0; i < 2000; i++) {
      let a = 0, b = 0, rr = 0, t = 0;
      while (a < regra.alvo && b < regra.alvo && rr < 40) {
        const m = lista[Math.floor(rnd() * lista.length)]!; rr++; t += m.duracao + PAUSA_S; total++; if (m.fim === 'tempo') rel++;
        const p = m.fim === 'ring-out' ? regra.ro : 1; if (lado(m) === 'A') a += p; else if (lado(m) === 'B') b += p;
      }
      const ven = a >= regra.alvo ? 'A' : b >= regra.alvo ? 'B' : null;
      rod += rr; seg += t; n++; if (ven === (favA ? 'A' : 'B')) fav++; if (ven && Math.min(a, b) === 0) varr++;
    }
  }
  return { rodadas: rod / n, segundos: seg / n, favorito: fav / n, varrida: varr / n, relogio: rel / (total || 1) };
}

for (const arq of arquivos) {
  const ms = (JSON.parse(readFileSync(arq, 'utf8')) as Medida[]).filter((m) => m.estadio === 'bb10');
  const dur = ms.map((m) => m.duracao), n = ms.length;
  const fins = new Map<string, number>(); ms.forEach((m) => fins.set(m.fim, (fins.get(m.fim) ?? 0) + 1));
  const dec = ms.filter((m) => m.vencedor !== null);
  console.log(`## ${arq}: ${n} duelos`);
  console.log(
    `rodada s: média ${f1(dur.reduce((s, x) => s + x, 0) / n)} · p50 ${f1(q(dur, 0.5))} · p90 ${f1(q(dur, 0.9))} · máx ${f1(Math.max(...dur))} · cauda ≥ 45 s ${
      pct(dur.filter((d) => d >= 45).length, n)
    } · teto ${pct(fins.get('teto') ?? 0, n)} · < 3 s ${pct(dur.filter((d) => d < 3).length, n)}`
  );
  console.log(
    'fins: ' + [...fins].map(
      ([k, v]) => `${k} ${pct(v, n)}`
    ).join(' · ') + ` · empates/sem vencedor ${pct(n - dec.length, n)} · viradas (vencedor atrás > 5 pts aos 50%) ${
      pct(ms.filter(virou).length, dec.length)
    } dos decididos`
  );
  for (
    const [nome, regra] of [
      ['3 pts, 1/1 (hoje)', { ro: 1, alvo: 3 }], ['melhor de 3 (2 pts)', { ro: 1, alvo: 2 }], ['3 pts, ring-out 2', { ro: 2, alvo: 3 }]
    ] as const
  ) {
    const s = serie(ms, regra);
    console.log(
      `  série ${nome}: ${s.rodadas.toFixed(2)} rodadas · ~${s.segundos.toFixed(0)} s · favorito vence ${
        (100 * s.favorito).toFixed(0)
      }% · varrida ${(100 * s.varrida).toFixed(0)}% · rodadas pelo relógio ${(100 * s.relogio).toFixed(0)}%`
    );
  }
  console.log('');
}
