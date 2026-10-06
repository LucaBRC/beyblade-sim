// claude---(arcade-status)
// Compara as medidas dos status: cada argumento é `rótulo=arquivo.json[+arquivo2.json...]` (vários arquivos do mesmo modelo, de faixas
// de semente diferentes, somam). Por configuração: pares 100–0, o espalhamento das taxas dos beys, empates, duração, fins e a matriz
// tipo × tipo (o triângulo). Escreve o Markdown na saída padrão.
//   node src/tools/diag/arcade-status/comparar.ts hoje=m0.json m1=m1a.json+m1b.json m2=m2.json
import { readFileSync } from 'node:fs';
import type { Linha } from './trabalhador.ts';

const pct = (x: number): string => `${(100 * x).toFixed(0)}%`;
const TIPOS = ['ataque', 'defesa', 'stamina', 'equilibrio'] as const;

/** soma as linhas do mesmo par (a, b) de vários arquivos */
function somar(arquivos: string[]): { linhas: Linha[]; carimbos: string[]; segundos: number } {
  const m = new Map<string, Linha>(), carimbos: string[] = [];
  let segundos = 0;
  for (const f of arquivos) {
    const j = JSON.parse(readFileSync(f, 'utf8')) as { carimbo: { commit: string; sujo: boolean }; segundos: number; filhos: number; linhas: Linha[] };
    carimbos.push(`${j.carimbo.commit}${j.carimbo.sujo ? '*' : ''}`); segundos += j.segundos * j.filhos;
    for (const l of j.linhas) {
      const k = `${l.a}|${l.b}`, x = m.get(k);
      if (!x) { m.set(k, { ...l, fins: { ...l.fins } }); continue; }
      const n = x.sementes + l.sementes;
      x.duracaoMedia = (x.duracaoMedia * x.sementes + l.duracaoMedia * l.sementes) / n;
      x.sementes = n; x.vitoriasA += l.vitoriasA; x.vitoriasB += l.vitoriasB; x.empates += l.empates;
      for (const f2 of Object.keys(x.fins) as (keyof Linha['fins'])[]) x.fins[f2] += l.fins[f2];
    }
  }
  return { linhas: [...m.values()], carimbos, segundos };
}

/** taxa de cada bey = (vitórias + ½ empates) / duelos, sobre os pares do subconjunto */
function taxas(ls: readonly Linha[]): Map<string, number> {
  const t = new Map<string, { p: number; n: number }>(), pega = (id: string) => t.get(id) ?? (t.set(id, { p: 0, n: 0 }), t.get(id)!);
  for (const l of ls) {
    const a = pega(l.a), b = pega(l.b);
    a.p += l.vitoriasA + 0.5 * l.empates; b.p += l.vitoriasB + 0.5 * l.empates; a.n += l.sementes; b.n += l.sementes;
  }
  return new Map([...t].map(([id, x]) => [id, x.p / x.n]));
}

/** a taxa de cada tipo (linha) contra cada tipo (coluna), sobre os duelos entre beys de tipos diferentes; chave `linha|coluna` */
function celulas(ls: readonly Linha[]): Map<string, number> {
  const c = new Map<string, { p: number; n: number }>(),
  add = (x: string, y: string, p: number, n: number) => { const k = `${x}|${y}`, v = c.get(k) ?? { p: 0, n: 0 }; v.p += p; v.n += n; c.set(k, v); };
  for (const l of ls) { add(l.tipoA, l.tipoB, l.vitoriasA + 0.5 * l.empates, l.sementes); add(l.tipoB, l.tipoA, l.vitoriasB + 0.5 * l.empates, l.sementes); }
  return new Map([...c].filter(([k]) => k.split('|')[0] !== k.split('|')[1]).map(([k, v]) => [k, v.p / v.n]));
}
function matriz(ls: readonly Linha[]): string[] {
  const c = celulas(ls), cel = (x: string, y: string): string => (c.has(`${x}|${y}`) ? pct(c.get(`${x}|${y}`)!) : '–');
  return [
    '| tipo \\ contra | ' + TIPOS.join(' | ') + ' |', '|---|' + TIPOS.map(() => '---|').join(''),
    ...TIPOS.map((x) => `| ${x} | ${TIPOS.map((y) => cel(x, y)).join(' | ')} |`)
  ];
}
/** o desvio médio das células da matriz tipo × tipo em relação a 50% (0 = os tipos se equivalem) */
const desvioDeTipo = (ls: readonly Linha[]): number => { const v = [...celulas(ls).values()]; return v.reduce((s, x) => s + Math.abs(x - 0.5), 0) / v.length; };

const args = process.argv.slice(2).map((a) => { const [r, f] = a.split('='); return { rotulo: r!, ...somar(f!.split('+')) }; });
const linhaDe = (r: string, ls: Linha[]): string => {
  const duelos = ls.reduce((s, l) => s + l.sementes, 0), t = [...taxas(ls).values()], media = t.reduce((s, x) => s + x, 0) / t.length;
  const dp = Math.sqrt(t.reduce((s, x) => s + (x - media) ** 2, 0) / t.length),
  cem = ls.filter((l) => l.vitoriasA === l.sementes || l.vitoriasB === l.sementes).length;
  const fins = (k: keyof Linha['fins']): number => ls.reduce((s, l) => s + l.fins[k], 0) / duelos;
  const dur = ls.reduce((s, l) => s + l.duracaoMedia * l.sementes, 0) / duelos, curto = ls.filter((l) => l.duracaoMedia < 4).length;
  return `| ${r} | ${ls.length} × ${ls[0]!.sementes} = ${duelos} | ${cem} (${
    pct(cem / ls.length)
  }) | ${pct(dp)} | ${pct(Math.min(...t))}–${pct(Math.max(...t))} | ${
    pct(desvioDeTipo(ls))
  } | ${
    pct(fins('empate') + fins('teto'))
  } | ${dur.toFixed(1)} s | ${curto} | ${pct(fins('ring-out'))} / ${pct(fins('sleep-out'))} / ${pct(fins('teto'))} |`;
};
const saida = [
  '| config | pares × sementes = duelos | pares 100–0 | desvio-padrão das taxas | pior–melhor bey | desvio médio tipo × tipo | sem vencedor (empate+teto) | duração média | pares < 4 s | ring-out / sleep-out / teto |', '|---|---|---|---|---|---|---|---|---|---|',
  ...args.map((a) => linhaDe(a.rotulo, a.linhas)), '',
  `Carimbos: ${
    args.map((a) => `${a.rotulo} ${[...new Set(a.carimbos)].join('+')}`).join('; ')
  }. CPU somada: ${args.map((a) => `${a.rotulo} ${(a.segundos / 60).toFixed(1)} min`).join(', ')}.`,
  '',
];
for (const a of args) {
  const t = [...taxas(a.linhas)].sort((x, y) => y[1] - x[1]);
  saida.push(
    `### ${a.rotulo}`, '', 'Taxa por bey (todos os duelos do subconjunto): ' + t.map(([id, x]) => `${id} ${pct(x)}`).join('; '), '', ...matriz(a.linhas), ''
  );
}
console.log(saida.join('\n'));
