// claude---(diagnostico-batalhas)
// Junta os .jsonl do medir.ts e imprime em markdown: uma linha por variante (ritmo, tensão, final), o desfecho, a
// variedade por par de tipos e quantas faixas-alvo de design cada variante cumpre (ALVOS, abaixo; escolha de design).
// uso: node src/tools/diag/diagnostico-batalhas/resumo.ts <arquivo.jsonl ...>
import { readFileSync } from 'node:fs';
import type { Medida } from './rodada.ts';

const ms: Medida[] = process.argv.slice(2).flatMap((f) => readFileSync(f, 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l) as Medida));
const q = (xs: number[], p: number): number => {
  const s = [...xs].sort((a, b) => a - b); return s.length ? s[Math.min(s.length - 1, Math.floor(p * s.length))]! : NaN;
};
const pc = (n: number, d: number): number => (100 * n) / Math.max(d, 1);
const f = (x: number, c = 1): string => (Number.isFinite(x) ? x.toFixed(c).replace('.', ',') : '—');
// pelo tipo da ponta: ataque (RF, R2F, LF, CS), defesa (WB, SD), stamina (ES, S, WD, FS)
const tipo = (id: string): string => (/(105rf|w105r2f|lw105lf|d125cs)$/.test(id) ? 'A' : /(145wb|h145sd)$/.test(id) ? 'D' : 'S');
/** duração com o teto contado como 90 s (o teto puxa a mediana para cima, como deve) */
const dur = (m: Medida): number => m.fim ?? 90;

interface Linha {
  v: string; n: number; d: number[]; ro15: number; um: number; g: number; gps: number; perto: number; vir: number; quase: number; vazio: number; morto: number;
  vd: number; voo: number; teto: number
}
const linhas: Linha[] = [];
for (const v of [...new Set(ms.map((m) => m.variante))]) {
  const xs = ms.filter((m) => m.variante === v), n = xs.length;
  linhas.push({
    v, n, d: [0.25, 0.5, 0.75].map((p) => q(xs.map(dur), p)),
    ro15: pc(xs.filter((m) => m.como.startsWith('saiu') && m.primeiro !== null && m.fim! - m.primeiro <= 1.5).length, n),
    um: pc(xs.filter((m) => m.golpes <= 1).length, n), g: q(xs.map((m) => m.golpes), 0.5),
    gps: q(xs.map((m) => m.golpes / dur(m)), 0.5), perto: 100 * q(xs.map((m) => m.perto), 0.5),
    vir: pc(xs.filter((m) => m.viradas > 0).length, n), quase: pc(xs.filter((m) => m.quase > 0).length, n),
    vazio: q(xs.map((m) => m.maiorVazio), 0.5), morto: q(xs.filter((m) => m.finalMorto !== null).map((m) => m.finalMorto!), 0.5),
    vd: q(xs.filter((m) => m.vDepois !== null).map((m) => m.vDepois!), 0.5), voo: q(xs.filter((m) => m.subida !== null).map((m) => m.subida!), 0.5),
    teto: pc(xs.filter((m) => m.como === 'teto').length, n),
  });
}
console.log('| variante | n | duração p25 / med / p75 (s) | teto | RO ≤ 1,5 s do 1º choque | ≤ 1 golpe | golpes (med) | golpes/s | perto | c/ virada | c/ quase-saída | maior vazio (s) | final morto (s) | \\|v\\| depois | voo (mm) |');
console.log('|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|');
for (const l of linhas) console.log(
  `| ${l.v} | ${l.n} | ${
    l.d.map((x) => f(x)).join(' / ')
  } | ${f(l.teto, 0)}% | ${f(l.ro15, 0)}% | ${f(l.um, 0)}% | ${l.g} | ${f(l.gps, 2)} | ${
    f(l.perto, 0)
  }% | ${f(l.vir, 0)}% | ${f(l.quase, 0)}% | ${f(l.vazio)} | ${f(l.morto)} | ${f(l.vd, 2)} | ${f(l.voo, 0)} |`
);

console.log('\n| variante | saiu (saída) | saiu (parede) | sem-giro | tombou | empate | teto |');
console.log('|---|---|---|---|---|---|---|');
for (const v of linhas.map((l) => l.v)) {
  const xs = ms.filter((m) => m.variante === v), c = (k: string): string => `${f(pc(xs.filter((m) => m.como === k).length, xs.length), 0)}%`;
  console.log(`| ${v} | ${c('saiu-saida')} | ${c('saiu-parede')} | ${c('sem-giro')} | ${c('tombou')} | ${c('empate')} | ${c('teto')} |`);
}

const PARES = ['A×A', 'A×D', 'A×S', 'D×D', 'D×S', 'S×S'];
console.log(`\nPor par de tipos: duração mediana (s) / ring out\n\n| variante | ${PARES.join(' | ')} |\n|---|${PARES.map(() => '---').join('|')}|`);
for (const v of linhas.map((l) => l.v)) {
  const xs = ms.filter((m) => m.variante === v);
  const cel = (k: string): string => {
    const ys = xs.filter((m) => [tipo(m.a), tipo(m.b)].sort().join('×') === k);
    return `${f(q(ys.map(dur), 0.5))} / ${f(pc(ys.filter((m) => m.como.startsWith('saiu')).length, ys.length), 0)}%`;
  };
  console.log(`| ${v} | ${PARES.map(cel).join(' | ')} |`);
}

// faixas-alvo de design (ritmo de luta de pião: curta o bastante para repetir, longa o bastante para ter meio)
const ALVOS: [string, (l: Linha) => boolean][] = [
  ['duração mediana 10–45 s', (l) => l.d[1]! >= 10 && l.d[1]! <= 45],
  ['RO ≤ 1,5 s do 1º choque < 15%', (l) => l.ro15 < 15],
  ['≤ 1 golpe < 15%', (l) => l.um < 15],
  ['golpes/s 0,4–1,5', (l) => l.gps >= 0.4 && l.gps <= 1.5],
  ['≥ 1 virada em ≥ 40%', (l) => l.vir >= 40],
  ['≥ 1 quase-saída em ≥ 30%', (l) => l.quase >= 30],
  ['final morto mediano < 3 s', (l) => l.morto < 3],
  ['teto < 5%', (l) => l.teto < 5],
];
console.log(`\n| variante | ${ALVOS.map(([n]) => n).join(' | ')} | total |\n|---|${ALVOS.map(() => '---').join('|')}|---|`);
for (const l of linhas) console.log(
  `| ${l.v} | ${ALVOS.map(([, t]) => (t(l) ? 'sim' : '·')).join(' | ')} | ${ALVOS.filter(([, t]) => t(l)).length}/${ALVOS.length} |`
);
