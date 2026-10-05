// claude---(diagnostico-batalhas)
// Junta os .jsonl do medir.ts e imprime a tabela: duração, 1º choque, como acaba, golpes, Δv depois do 1º choque.
// uso: node src/tools/diag/diagnostico-batalhas/resumo.ts <arquivo.jsonl ...>
import { readFileSync } from 'node:fs';
import type { Medida } from './rodada.ts';

const ms: Medida[] = process.argv.slice(2).flatMap((f) => readFileSync(f, 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l) as Medida));
const q = (xs: number[], p: number): number => { const s = [...xs].sort((a, b) => a - b); return s.length ? s[Math.min(s.length - 1, Math.floor(p * s.length))]! : NaN; };
const pct = (n: number, d: number): string => `${((100 * n) / Math.max(d, 1)).toFixed(0)}%`;
const f1 = (x: number): string => (Number.isFinite(x) ? x.toFixed(2) : '—');
// pelo tipo da ponta: ataque (RF, R2F, LF, CS), defesa (WB, SD), stamina (ES, S, WD, FS)
const tipo = (id: string): string => (/(105rf|w105r2f|lw105lf|d125cs)$/.test(id) ? 'A' : /(145wb|h145sd)$/.test(id) ? 'D' : 'S');

for (const v of [...new Set(ms.map((m) => m.variante))]) {
  const xs = ms.filter((m) => m.variante === v), n = xs.length;
  const fins = xs.filter((m) => m.fim !== null).map((m) => m.fim as number);
  const pos = xs.filter((m) => m.fim !== null && m.primeiro !== null && m.fim >= m.primeiro).map((m) => (m.fim as number) - (m.primeiro as number));
  const como = (c: string): number => xs.filter((m) => m.como === c).length;
  const roEm = (s: number): number => xs.filter((m) => m.como.startsWith('saiu') && m.primeiro !== null && (m.fim as number) - m.primeiro <= s).length;
  console.log(`\n== ${v}: ${n} duelos`);
  console.log(`duração (s): p10 ${f1(q(fins, 0.1))} · p25 ${f1(q(fins, 0.25))} · mediana ${f1(q(fins, 0.5))} · p75 ${f1(q(fins, 0.75))} · p90 ${f1(q(fins, 0.9))} · teto ${como('teto')}`);
  console.log(`1º choque (s): p10 ${f1(q(xs.filter((m) => m.primeiro !== null).map((m) => m.primeiro!), 0.1))} · mediana ${f1(q(xs.filter((m) => m.primeiro !== null).map((m) => m.primeiro!), 0.5))} · sem choque ${xs.filter((m) => m.primeiro === null).length}`);
  console.log(`fim − 1º choque (s): p25 ${f1(q(pos, 0.25))} · mediana ${f1(q(pos, 0.5))} · p75 ${f1(q(pos, 0.75))}`);
  console.log(`como: saiu-parede ${pct(como('saiu-parede'), n)} · saiu-saida ${pct(como('saiu-saida'), n)} · sem-giro ${pct(como('sem-giro'), n)} · tombou ${pct(como('tombou'), n)} · empate ${pct(como('empate'), n)} · teto ${pct(como('teto'), n)}`);
  console.log(`ring out até 0,5 / 1,5 / 5 s do 1º choque: ${pct(roEm(0.5), n)} / ${pct(roEm(1.5), n)} / ${pct(roEm(5), n)}`);
  const g = xs.map((m) => m.golpes);
  console.log(`golpes (≥ 0,004 N·s) até o fim: p10 ${q(g, 0.1)} · mediana ${q(g, 0.5)} · p90 ${q(g, 0.9)} · com 1 golpe só ${pct(g.filter((x) => x <= 1).length, n)} · choques mediana ${q(xs.map((m) => m.choques), 0.5)}`);
  const vd = xs.filter((m) => m.vDepois).map((m) => Math.max(...m.vDepois!));
  console.log(`|v| máx 100 ms depois do 1º choque (m/s): p25 ${f1(q(vd, 0.25))} · mediana ${f1(q(vd, 0.5))} · p75 ${f1(q(vd, 0.75))} · p90 ${f1(q(vd, 0.9))} (lançamento: 0,5)`);
  const sb = xs.filter((m) => m.subida !== null).map((m) => m.subida!);
  console.log(`voo máx 300 ms depois (mm acima do chão): mediana ${f1(q(sb, 0.5))} · p75 ${f1(q(sb, 0.75))} · p90 ${f1(q(sb, 0.9))} · > 5 mm ${pct(sb.filter((x) => x > 5).length, sb.length)}`);
  const j1 = xs.filter((m) => m.j1 !== null).map((m) => m.j1!);
  console.log(`impulso do 1º choque (N·s): mediana ${f1(q(j1, 0.5) * 1000)}e-3 · p90 ${f1(q(j1, 0.9) * 1000)}e-3 · perto (< 6 cm) mediana ${pct(q(xs.map((m) => m.perto), 0.5) * 100, 100)} do tempo`);
  const gpm = xs.filter((m) => m.fim && m.fim > 0).map((m) => m.golpes / (m.fim as number));
  console.log(`golpes por segundo: mediana ${f1(q(gpm, 0.5))}`);
  // por tipo do par (A ataque, D defesa, S stamina/equilíbrio)
  const pares = new Map<string, Medida[]>();
  for (const m of xs) { const k = [tipo(m.a), tipo(m.b)].sort().join('×'); pares.set(k, [...(pares.get(k) ?? []), m]); }
  for (const [k, ys] of [...pares].sort()) {
    const fs = ys.filter((m) => m.fim !== null).map((m) => m.fim!);
    const ro = ys.filter((m) => m.como.startsWith('saiu')).length;
    console.log(`  ${k}: ${ys.length} · mediana ${f1(q(fs, 0.5))} s · ring out ${pct(ro, ys.length)} · golpes mediana ${q(ys.map((m) => m.golpes), 0.5)}`);
  }
}
