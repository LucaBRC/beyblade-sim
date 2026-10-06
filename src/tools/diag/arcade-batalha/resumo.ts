// claude---(arcade-batalha)
// Lê o JSON do medir.ts e imprime as tabelas do diagnóstico (duração, 1º choque, choques, viradas de liderança, previsibilidade,
// séries). Uso: node src/tools/diag/arcade-batalha/resumo.ts <saida.json> [estadio=bb10]
import { readFileSync } from 'node:fs';
import { PASSO_S, type Medida } from './duelo.ts';

const [arq = 'arcade-batalha.json', estadio = 'bb10'] = process.argv.slice(2);
const todos = (JSON.parse(readFileSync(arq, 'utf8')) as Medida[]).filter((m) => m.estadio === estadio);
const pct = (x: number, n = todos.length): string => `${((100 * x) / n).toFixed(0)}%`;
const q = (v: number[], p: number): number => { const s = [...v].sort((x, y) => x - y); return s[Math.min(s.length - 1, Math.floor(p * s.length))] ?? NaN; };
const f1 = (x: number): string => x.toFixed(1);
const media = (v: number[]): number => v.reduce((s, x) => s + x, 0) / (v.length || 1);

/** choques agrupados: um "golpe" = choques com menos de 0,15 s entre si */
const golpes = (m: Medida): number[] => m.choques.reduce<number[]>((g, t) => (g.length && t - g[g.length - 1]! < 0.15 ? g : [...g, t]), []);
const dur = todos.map((m) => m.duracao);
console.log(`## ${estadio}: ${todos.length} duelos\n`);
console.log(`duração s: média ${f1(media(dur))} · p10 ${f1(q(dur, 0.1))} · p50 ${f1(q(dur, 0.5))} · p90 ${f1(q(dur, 0.9))} · máx ${f1(Math.max(...dur))}`);
const faixas: [string, number, number][] = [
  ['< 3 s', 0, 3], ['3–6', 3, 6], ['6–10', 6, 10], ['10–15', 10, 15], ['15–25', 15, 25], ['25–45', 25, 45], ['≥ 45', 45, 1e9]
];
console.log('histograma: ' + faixas.map(([n, a, b]) => `${n} ${pct(dur.filter((d) => d >= a && d < b).length)}`).join(' · '));
const fins = new Map<string, number>(); todos.forEach((m) => fins.set(m.fim, (fins.get(m.fim) ?? 0) + 1));
console.log('fins: ' + [...fins].map(([k, v]) => `${k} ${pct(v)}`).join(' · '));
for (const fim of ['ring-out', 'sleep-out']) {
  const d = todos.filter((m) => m.fim === fim).map((m) => m.duracao);
  if (d.length) console.log(`  ${fim}: n ${d.length}, duração p10 ${f1(q(d, 0.1))} · p50 ${f1(q(d, 0.5))} · p90 ${f1(q(d, 0.9))}`);
}

const g = todos.map(golpes), primeiro = g.filter((x) => x.length).map((x) => x[0]!);
console.log(
  `\n1º choque: nunca ${pct(g.filter((x) => !x.length).length)} · p10 ${f1(q(primeiro, 0.1))} · p50 ${f1(q(primeiro, 0.5))} · p90 ${f1(q(primeiro, 0.9))} s`
);
console.log(
  `golpes (bey × bey) por duelo: média ${
    f1(media(g.map((x) => x.length)))
  } · p50 ${q(g.map((x) => x.length), 0.5)} · p90 ${q(g.map((x) => x.length), 0.9)}; por 10 s de duelo ${
    f1(10 * media(g.map((x) => x.length)) / media(dur))
  }`
);
const ro = todos.filter((m) => m.fim === 'ring-out');
const desde = ro.map((m) => { const x = golpes(m); return x.length ? m.duracao - x[x.length - 1]! : NaN; }).filter((x) => !Number.isNaN(x));
console.log(
  `ring-out: ${pct(desde.filter((x) => x < 1).length, desde.length)} saem < 1 s depois do último golpe (p50 ${f1(q(desde, 0.5))} s); ${
    pct(ro.filter((m) => { const x = golpes(m); return x.length && m.duracao - x[0]! < 2; }).length, ro.length)
  } saem < 2 s depois do 1º golpe; antes dos 3 s de duelo: ${pct(ro.filter((m) => m.duracao < 3).length, ro.length)}`
);
const so = todos.filter((m) => m.fim === 'sleep-out'), sg = so.map(golpes);
console.log(
  `sleep-out: golpes antes do fim p50 ${q(sg.map((x) => x.length), 0.5)}; último golpe a ${
    f1(q(sg.flatMap((x, i) => (x.length ? [so[i]!.duracao - x[x.length - 1]!] : [])), 0.5))
  } s do fim (p50); sem nenhum golpe ${pct(sg.filter((x) => !x.length).length, so.length)}`
);

// liderança: a barra de giro (ω ÷ ω do começo) de cada lado, com histerese de 5 pontos
const lider = (m: Medida, i: number): number => (m.barra[i]![0] - m.barra[i]![1]);
let viradas = 0, comViradas = 0, previu25 = 0, previu50 = 0, previu75 = 0, comVenc = 0, virouNoFim = 0;
const gapFim: number[] = [];
for (const m of todos) {
  if (m.vencedor === null || m.barra.length < 8) continue;
  comVenc++;
  let estado = 0, n = 0;
  for (let i = 0; i < m.barra.length; i++) {
    const d = lider(m, i); const novo = d > 0.05 ? 1 : d < -0.05 ? -1 : 0; if (novo !== 0) { if (estado !== 0 && novo !== estado) n++; estado = novo; }
  }
  viradas += n; if (n) comViradas++;
  const sinal = m.vencedor === 0 ? 1 : -1, na = (f: number): boolean => lider(m, Math.floor(f * (m.barra.length - 1))) * sinal > 0;
  if (na(0.25)) previu25++; if (na(0.5)) previu50++; if (na(0.75)) previu75++;
  if (m.fim === 'sleep-out') gapFim.push(Math.abs(lider(m, m.barra.length - 1)));
  if (m.barra.length * PASSO_S > 8 && lider(m, Math.floor(0.5 * (m.barra.length - 1))) * sinal < -0.1) virouNoFim++;
}
console.log(
  `\nliderança (barra de giro, histerese 5 pts): viradas por duelo ${(viradas / comVenc).toFixed(2)} · duelos com ≥ 1 virada ${pct(comViradas, comVenc)}`
);
console.log(
  `quem lidera a barra aos 25% / 50% / 75% do tempo vence: ${
    pct(previu25, comVenc)
  } / ${pct(previu50, comVenc)} / ${pct(previu75, comVenc)}; virada de verdade (vencedor atrás por > 10 pts aos 50%, duelo > 8 s) ${
    pct(virouNoFim, comVenc)
  }`
);

// previsibilidade por par e séries
const pares = new Map<string, Medida[]>(); todos.forEach((m) => { const k = [m.a, m.b].sort().join(' × '); pares.set(k, [...(pares.get(k) ?? []), m]); });
const serie = (p: number, alvo: number): { rodadas: number; vence: number } => { // P(A faz `alvo` pontos antes de B) e nº esperado de rodadas
  const f = new Map<string, [number, number]>();
  const r = (a: number, b: number): [number, number] => {
    if (a === alvo) return [1, 0]; if (b === alvo) return [0, 0]; const k = `${a},${b}`; if (f.has(k)) return f.get(k)!; const x = r(a + 1, b), y = r(a, b + 1);
    const v: [number, number] = [p * x[0] + (1 - p) * y[0], 1 + p * x[1] + (1 - p) * y[1]]; f.set(k, v); return v;
  };
  const [vence, rodadas] = r(0, 0); return { rodadas, vence };
};
let unanimes = 0, nPares = 0; const linhas: string[] = [];
const acc: Record<number, { r: number; fav: number; favRod: number; n: number }> = {
  2: { r: 0, fav: 0, favRod: 0, n: 0 }, 3: { r: 0, fav: 0, favRod: 0, n: 0 }, 5: { r: 0, fav: 0, favRod: 0, n: 0 }
};
for (const [k, ms] of pares) {
  const [a0] = k.split(' × '); const dec = ms.filter((m) => m.vencedor !== null);
  if (!dec.length) continue; nPares++;
  const vitA = dec.filter((m) => (m.vencedor === 0 ? m.a : m.b) === a0).length, p = vitA / dec.length, mesmo = a0 === k.split(' × ')[1];
  if (vitA === 0 || vitA === dec.length) unanimes++;
  linhas.push(`${k}: ${vitA}–${dec.length - vitA} em ${ms.length} · dur ${f1(media(ms.map((m) => m.duracao)))} s${mesmo ? ' (espelho)' : ''}`);
  const fav = Math.max(p, 1 - p);
  for (const alvo of [2, 3, 5]) { const s = serie(fav, alvo), a = acc[alvo]!; a.r += s.rodadas; a.fav += s.vence; a.favRod += fav; a.n++; }
}
console.log(`\npares: ${nPares}; resultado igual em todas as sementes (lançamento não decide): ${pct(unanimes, nPares)}`);
linhas.forEach((l) => console.log('  ' + l));
const dm = media(dur);
console.log('\nsérie (média dos pares; favorito = o lado com mais vitórias; pausa 8 s entre rodadas):');
for (const [alvo, nome] of [[2, 'melhor de 3 (2 pts)'], [3, 'até 3 pts (hoje, 1 pt por fim)'], [5, 'melhor de 9 (5 pts)']] as const) {
  const a = acc[alvo]!;
  console.log(
    `  ${nome}: ${(a.r / a.n).toFixed(2)} rodadas · ~${
      f1((a.r / a.n) * (dm + 8))
    } s · favorito vence a série ${pct(a.fav, a.n)} (a rodada: ${pct(a.favRod, a.n)})`
  );
}
