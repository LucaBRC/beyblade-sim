// claude---(contato-duracao)
// Junta os .jsonl do medir.ts numa tabela por variante (uma coluna por arquivo).
//   node src/tools/diag/contato-duracao/resumo.ts a.jsonl b.jsonl ... [--espelho]
// --espelho: separa os pares com o L-Drago (giro oposto) dos outros (mesmo sentido).

import { readFileSync } from 'node:fs';
import { percentil } from '../percentis.ts';
import type { Metricas } from './duelo.ts';

type Linha = Metricas & { carimbo: string; variante: string; hz: number };

const args = process.argv.slice(2);
const espelho = args.includes('--espelho');
const arquivos = args.filter((a) => !a.startsWith('--'));
const ler = (f: string): Linha[] => readFileSync(f, 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l) as Linha);
const pct = (xs: number[], p: number): number => percentil([...xs].sort((x, y) => x - y), p);
const f2 = (x: number): string => (Number.isFinite(x) ? x.toFixed(2) : '—');

function coluna(ls: Linha[]): Record<string, string> {
  const n = ls.length;
  const comChoque = ls.filter((l) => l.tChoque !== null);
  const v = comChoque.map((l) => l.vDepois as number), s = comChoque.map((l) => l.sobe as number);
  const d = ls.map((l) => l.duracao), g = ls.map((l) => l.grude);
  const fins = (k: Linha['fim']): string => `${ls.filter((l) => l.fim === k).length}`;
  const ticks = ls.reduce((x, l) => x + l.ticks, 0), cpu = ls.reduce((x, l) => x + l.cpu, 0);
  return {
    'duelos (com choque)': `${n} (${comChoque.length})`,
    'ring out ≤ 1,5 s do 1º choque': `${((100 * ls.filter((l) => l.ringOut15).length) / n).toFixed(0)}% (${ls.filter((l) => l.ringOut15).length})`,
    'v depois p50 / p90 (m/s)': `${f2(pct(v, 50))} / ${f2(pct(v, 90))}`,
    'sobe p50 / p90 (mm)': `${f2(pct(s, 50))} / ${f2(pct(s, 90))}`,
    'duração p50 / p90 (s)': `${f2(pct(d, 50))} / ${f2(pct(d, 90))}`,
    'grude 10 s, média / p90 (%)': `${(100 * g.reduce((x, y) => x + y, 0) / n).toFixed(1)} / ${(100 * pct(g, 90)).toFixed(1)}`,
    'fim saiu / tombou / sem giro / teto': `${fins('saiu')} / ${fins('tombou')} / ${fins('sem-giro')} / ${fins('teto')}`,
    'vazão do duelo (ticks/s)': `${((1000 * ticks) / cpu).toFixed(0)}`,
    carimbo: [...new Set(ls.map((l) => l.carimbo))].join(','),
  };
}

const grupos: [string, Linha[]][] = [];
for (const f of arquivos) {
  const ls = ler(f);
  const nome = `${ls[0]?.variante ?? f} @${ls[0]?.hz ?? '?'}`;
  if (!espelho) { grupos.push([nome, ls]); continue; }
  const ld = (l: Linha): boolean => l.a.includes('l-drago') || l.b.includes('l-drago');
  grupos.push([`${nome} oposto`, ls.filter(ld)], [`${nome} mesmo`, ls.filter((l) => !ld(l))]);
}
const cols = grupos.map(([nome, ls]) => [nome, coluna(ls)] as const);
const linhas = Object.keys(cols[0]?.[1] ?? {});
console.log(`| medida | ${cols.map(([n]) => n).join(' | ')} |`);
console.log(`|---|${cols.map(() => '---').join('|')}|`);
for (const k of linhas) console.log(`| ${k} | ${cols.map(([, c]) => c[k]).join(' | ')} |`);
