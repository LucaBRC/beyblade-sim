// claude---(lancamento-forca)
// Tabela da medida: node src/tools/diag/lancamento-forca/resumo.ts <forca.json>
// Por configuração: duelos, ring-out, sleep-out, teto (75 s), fins < 3 s, duração média e p50, e "mesmo vencedor do padrão desligado".
import { readFileSync } from 'node:fs';
import type { Duelo } from './medir.ts';

const duelos = JSON.parse(readFileSync(process.argv[2] ?? 'lancamento-forca.json', 'utf8')) as Duelo[];
const pct = (x: number, n: number): string => `${Math.round((100 * x) / n)}%`;
const chave = (d: Duelo): string => `${d.a}|${d.b}|${d.semente}`;
const nomes = [...new Set(duelos.map((d) => d.config))];
const base = new Map(duelos.filter((d) => d.config === nomes[0]).map((d) => [chave(d), d.vencedor]));
console.log('| configuração | duelos | ring-out | sleep-out | teto | < 3 s | duração média | p50 | mesmo vencedor do padrão |');
console.log('|---|---|---|---|---|---|---|---|---|');
for (const nome of nomes) {
  const g = duelos.filter((d) => d.config === nome), n = g.length, c = (f: string): number => g.filter((d) => d.fim === f).length;
  const ds = g.map((d) => d.duracao).sort((a, b) => a - b);
  const mesmo = g.filter((d) => base.get(chave(d)) === d.vencedor).length;
  console.log(
    `| ${nome} | ${n} | ${pct(c('ring-out'), n)} | ${pct(c('sleep-out'), n)} | ${pct(c('teto'), n)} | ${pct(g.filter((d) => d.duracao < 3).length, n)} | ${
      (ds.reduce((s, x) => s + x, 0) / n).toFixed(1)
    } s | ${ds[Math.floor(n / 2)]!.toFixed(1)} s | ${pct(mesmo, n)} |`
  );
}
