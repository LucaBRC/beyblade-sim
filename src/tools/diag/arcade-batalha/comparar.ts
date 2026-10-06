// claude---(arcade-batalha)
// Compara duas medidas nas mesmas sementes e pares (ex.: sem golpes × a CPU jogando a Investida): duração, fins, golpes, viradas, quem vence.
// Uso: node src/tools/diag/arcade-batalha/comparar.ts <base.json> <outra.json>
import { readFileSync } from 'node:fs';
import type { Medida } from './duelo.ts';

const [base = 'base.json', outra = 'outra.json'] = process.argv.slice(2);
const le = (a: string): Medida[] => (JSON.parse(readFileSync(a, 'utf8')) as Medida[]).filter((m) => m.estadio === 'bb10');
const B = le(base), O = le(outra), chave = (m: Medida): string => `${m.a}|${m.b}|${m.semente}`;
const mapa = new Map(O.map((m) => [chave(m), m]));
const par = B.filter((m) => mapa.has(chave(m))).map((m) => [m, mapa.get(chave(m))!] as const);
const q = (v: number[], p: number): number => { const s = [...v].sort((x, y) => x - y); return s[Math.min(s.length - 1, Math.floor(p * s.length))] ?? NaN; };
const media = (v: number[]): number => v.reduce((s, x) => s + x, 0) / (v.length || 1);
const golpes = (m: Medida): number => m.choques.reduce<number[]>((g, t) => (g.length && t - g[g.length - 1]! < 0.15 ? g : [...g, t]), []).length;
const viradas = (m: Medida): number => {
  let e = 0, n = 0; for (const [x, y] of m.barra) { const d = x - y, s = d > 0.05 ? 1 : d < -0.05 ? -1 : 0; if (s) { if (e && s !== e) n++; e = s; } } return n;
};
const pct = (v: number, n = par.length): string => `${((100 * v) / n).toFixed(0)}%`;
console.log(`${par.length} duelos nas mesmas sementes (base = ${base}, outra = ${outra})`);
for (const [nome, lado] of [['base', 0], ['outra', 1]] as const) {
  const v = par.map((p) => p[lado]), d = v.map((m) => m.duracao);
  console.log(
    `${nome}: duração média ${media(d).toFixed(1)} · p50 ${q(d, 0.5).toFixed(1)} · < 3 s ${pct(d.filter((x) => x < 3).length)} · ≥ 45 s ${
      pct(d.filter((x) => x >= 45).length)
    } · ring-out ${
      pct(v.filter((m) => m.fim === 'ring-out').length)
    } · sleep-out ${
      pct(v.filter((m) => m.fim === 'sleep-out').length)
    } · golpes/duelo ${media(v.map(golpes)).toFixed(1)} · viradas/duelo ${media(v.map(viradas)).toFixed(2)}`
  );
}
console.log(
  `mesmo vencedor nas duas: ${
    pct(par.filter(([a, b]) => a.vencedor === b.vencedor).length)
  } · mesmo fim: ${pct(par.filter(([a, b]) => a.fim === b.fim).length)}`
);
