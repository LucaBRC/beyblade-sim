// claude---(arcade-batalha)
// Mais números da batalha: a barra de giro do perdedor num ring-out, a barra ao longo do tempo, o maior intervalo sem golpe e
// se o giro do lançamento (±8% de erro) prevê o vencedor. Uso: node src/tools/diag/arcade-batalha/extra.ts <medida.json> [estadio=bb10]
import { readFileSync } from 'node:fs';
import type { Medida } from './duelo.ts';

const [arq = 'arcade-batalha.json', estadio = 'bb10'] = process.argv.slice(2);
const todos = (JSON.parse(readFileSync(arq, 'utf8')) as Medida[]).filter((m) => m.estadio === estadio);
const q = (v: number[], p: number): number => { const s = [...v].sort((x, y) => x - y); return s[Math.min(s.length - 1, Math.floor(p * s.length))] ?? NaN; };
const golpes = (m: Medida): number[] => m.choques.reduce<number[]>((g, t) => (g.length && t - g[g.length - 1]! < 0.15 ? g : [...g, t]), []);
const f = (x: number, d = 2): string => (Number.isNaN(x) ? '-' : x.toFixed(d));

console.log(`## ${estadio}: ${todos.length} duelos`);
const ro = todos.filter((m) => m.fim === 'ring-out' && m.vencedor !== null);
const ultima = (m: Medida): readonly [number, number] | undefined => m.barra[m.barra.length - 1];
const perd = ro.map((m) => ultima(m)?.[m.vencedor === 0 ? 1 : 0] ?? NaN).filter((x) => !Number.isNaN(x));
console.log(
  `ring-out (n ${perd.length}): barra do perdedor ao sair p10/p50/p90 = ${f(q(perd, 0.1))} / ${f(q(perd, 0.5))} / ${f(q(perd, 0.9))} (1 = giro do começo)`
);
for (const t of [2, 5, 10, 20, 40]) {
  const v = todos.filter((m) => m.barra.length > t * 4).map((m) => (m.barra[t * 4]![0] + m.barra[t * 4]![1]) / 2);
  console.log(`  aos ${t} s: ${v.length} duelos ainda vivos, barra média p50 ${f(q(v, 0.5))}`);
}
const longos = todos.filter((m) => m.duracao > 15);
const folga = longos.map(
  (m) => {
    const g = golpes(m); let mx = g.length ? g[0]! : m.duracao; for (let i = 1; i < g.length; i++) mx = Math.max(mx, g[i]! - g[i - 1]!);
    return Math.max(mx, m.duracao - (g.length ? g[g.length - 1]! : 0));
  }
);
console.log(`duelos > 15 s (n ${longos.length}): maior intervalo sem golpe p50 ${f(q(folga, 0.5), 1)} s · p90 ${f(q(folga, 0.9), 1)} s`);
const ritmo = (m: Medida, h: 0 | 1): number => golpes(m).filter((t) => (t > m.duracao / 2) === (h === 1)).length / (m.duracao / 2) * 10;
console.log(
  `  golpes por 10 s, 1ª metade vs 2ª metade, p50: ${f(q(longos.map((m) => ritmo(m, 0)), 0.5), 1)} vs ${f(q(longos.map((m) => ritmo(m, 1)), 0.5), 1)}`
);
const dif = todos.map((m) => Math.abs(m.omega0[0] - m.omega0[1]) / Math.max(m.omega0[0], m.omega0[1]));
console.log(
  `lançamento: giro do começo p10/p50/p90 = ${
    f(q(todos.flatMap((m) => [...m.omega0]), 0.1), 0)
  } / ${
    f(q(todos.flatMap((m) => [...m.omega0]), 0.5), 0)
  } / ${f(q(todos.flatMap((m) => [...m.omega0]), 0.9), 0)} rad/s; diferença entre os dois lados p50 ${f(q(dif, 0.5), 3)} · p90 ${f(q(dif, 0.9), 3)}`
);
const pares = new Map<string, Medida[]>();
todos.filter((m) => m.vencedor !== null).forEach((m) => { const k = [m.a, m.b].sort().join('|'); pares.set(k, [...(pares.get(k) ?? []), m]); });
let n = 0, certo = 0, np = 0;
for (const [k, ms] of pares) {
  const A = k.split('|')[0]!, vA = ms.filter((m) => (m.vencedor === 0 ? m.a : m.b) === A).length;
  if (vA === 0 || vA === ms.length) continue; // só pares em que o resultado varia entre sementes
  np++; for (const m of ms) { n++; const w = m.vencedor!; if (m.omega0[w]! > m.omega0[1 - w]!) certo++; }
}
console.log(
  `pares em que o resultado varia (${np}): o vencedor tinha o maior giro de lançamento em ${certo} de ${n} duelos (${
    n ? f((100 * certo) / n, 0) : '-'
  }%; 50% = não prevê)`
);
