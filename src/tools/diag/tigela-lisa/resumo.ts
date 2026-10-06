// claude---(tigela-lisa)
// Lê o JSON do medir.ts e imprime a tabela BB-10 × BB-10 tigela lisa. Uso: node src/tools/diag/tigela-lisa/resumo.ts <saida.json>
import { readFileSync } from 'node:fs';
import type { Medida } from './duelo.ts';

const arq = process.argv[2] ?? 'tigela-lisa.json';
const { carimbo, medidas } = JSON.parse(readFileSync(arq, 'utf8')) as { carimbo: string; medidas: Medida[] };
const q = (v: number[], p: number): number => {
  const s = [...v].filter((x) => !Number.isNaN(x)).sort((x, y) => x - y); return s[Math.min(s.length - 1, Math.floor(p * s.length))] ?? NaN;
};
const f1 = (x: number): string => x.toFixed(1), e2 = (x: number): string => x.toExponential(2);
console.log(`carimbo ${carimbo} · ${medidas.length} duelos\n`);
console.log('| camada | estádio | n | duração p10 / p50 / p90 s | < 2 s | ring-out | sleep-out | teto | ring-out pelas saídas / por cima da parede | |Δn| p99 por tick (mediana) | |Δ²n| p99 (mediana) | resíduo da inclinação (mrad rms) |');
console.log('|---|---|---|---|---|---|---|---|---|---|---|---|');
for (const modo of ['fisica', 'arcade'] as const) for (const est of [...new Set(medidas.map((m) => m.estadio))]) {
  const m = medidas.filter((x) => x.modo === modo && x.estadio === est), d = m.map((x) => x.duracao);
  const c = (fim: string): number => m.filter((x) => x.fim === fim).length, ro = m.filter((x) => x.fim === 'ring-out');
  const pelas = ro.filter((x) => x.saida?.idx !== null && x.saida !== null).length, por = ro.filter((x) => x.saida?.idx === null).length;
  const res2 = m.reduce((s, x) => s + x.res2, 0), nRes = m.reduce((s, x) => s + x.nRes, 0);
  console.log(
    `| ${modo} | ${est} | ${m.length} | ${f1(q(d, 0.1))} / ${f1(q(d, 0.5))} / ${f1(q(d, 0.9))} | ${
      d.filter((x) => x < 2).length
    } | ${c('ring-out')} | ${c('sleep-out')} | ${c('teto')} | ${pelas} / ${por} | ${
      e2(q(m.map((x) => x.dn1.p99), 0.5))
    } | ${e2(q(m.map((x) => x.dn2.p99), 0.5))} | ${
      nRes ? (1000 * Math.sqrt(res2 / nRes)).toFixed(3) : '-'
    } |`
  );
}
console.log('\nPor par e semente (fim · duração s):');
const chave = (x: Medida): string => `${x.modo} ${x.a.split('-')[0]}×${x.b.split('-')[0]} s${x.semente}`;
const por = new Map<string, Medida[]>(); medidas.forEach((x) => por.set(chave(x), [...(por.get(chave(x)) ?? []), x]));
for (const [k, v] of por) console.log(
  `  ${k}: ` + v.map(
    (x) => `${x.estadio} ${x.fim}${x.saida ? `(${x.saida.idx ?? 'parede'}, r ${x.saida.raioMm.toFixed(0)})` : ''} ${f1(x.duracao)}`
  ).join(' · ')
);
