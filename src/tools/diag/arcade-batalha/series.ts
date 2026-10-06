// claude---(arcade-batalha)
// Formatos de série (quantos pontos, quanto vale cada fim, relógio da rodada): duração e quem vence a série.
//  1) sem relógio: conta exata (distribuição por rodada) sobre TODOS os pares da tabela de confrontos (Arcade, sem espelhos,
//     6 sementes por par: as probabilidades por par são grosseiras, a média dos 255 é que vale);
//  2) com relógio: reamostra os duelos da NOSSA amostra (medir.ts; poucos pares, enviesada para extremos) e decide por giro no tempo.
// Uso: node src/tools/diag/arcade-batalha/series.ts <confrontos.json> <medida.json>
import { readFileSync } from 'node:fs';
import type { Medida } from './duelo.ts';

const [arqConf = 'docs/medidas/confrontos-2026-10-04.json', arqMed = 'arcade-batalha.json'] = process.argv.slice(2);
const PAUSA_S = 8; // lançar de novo + o aviso do resultado
interface Linha {
  preset: string; a: string; b: string; sementes: number; vitoriasA: number; vitoriasB: number; empates: number; duracaoMedia: number;
  finsVitoriaA: Record<string, number>; finsVitoriaB: Record<string, number>
}
interface Regra { readonly nome: string; readonly ro: number; readonly so: number; readonly alvo: number }
const REGRAS: Regra[] = [
  { nome: 'hoje: 3 pts, ring-out 1 / sleep-out 1', ro: 1, so: 1, alvo: 3 },
  { nome: 'melhor de 3: 2 pts, 1 / 1', ro: 1, so: 1, alvo: 2 },
  { nome: '3 pts, ring-out 2 / sleep-out 1', ro: 2, so: 1, alvo: 3 },
  { nome: '4 pts, ring-out 2 / sleep-out 1', ro: 2, so: 1, alvo: 4 },
];

/** massa de probabilidade dos placares, rodada a rodada: [P(A vence a série), P(B vence), rodadas esperadas, P(varrida)] */
function serieExata(r: Regra, pAro: number, pAso: number, pBro: number, pBso: number): [number, number, number, number] {
  let massa = new Map<string, number>([['0,0', 1]]);
  let vA = 0, vB = 0, rodadas = 0, varrida = 0;
  const rest = 1 - pAro - pAso - pBro - pBso; // empate/teto: ninguém pontua, a rodada se repete
  for (let k = 0; k < 60 && massa.size; k++) {
    const prox = new Map<string, number>();
    const poe = (a: number, b: number, p: number): void => {
      if (p === 0) return;
      if (a >= r.alvo || b >= r.alvo) { if (a >= r.alvo) vA += p; else vB += p; if (Math.min(a, b) === 0) varrida += p; return; }
      const c = `${a},${b}`; prox.set(c, (prox.get(c) ?? 0) + p);
    };
    for (const [c, p] of massa) {
      const [a, b] = c.split(',').map(Number) as [number, number];
      rodadas += p; // a rodada k acontece com a massa que ainda não decidiu
      poe(a + r.ro, b, p * pAro); poe(a + r.so, b, p * pAso); poe(a, b + r.ro, p * pBro); poe(a, b + r.so, p * pBso); poe(a, b, p * rest);
    }
    massa = prox;
  }
  return [vA, vB, rodadas, varrida];
}

const conf = (JSON.parse(readFileSync(arqConf, 'utf8')).linhas as Linha[]).filter((l) => l.preset === 'arcade' && l.a !== l.b);
console.log(`## 1) conta exata sobre ${conf.length} pares do Arcade (${arqConf})\n`);
for (const r of REGRAS.slice(0, 4)) {
  let rod = 0, seg = 0, fav = 0, varr = 0;
  for (const l of conf) {
    const n = l.sementes, ro = (x: Record<string, number>): number => (x['ring-out'] ?? 0) / n,
    so = (x: Record<string, number>): number => (x['sleep-out'] ?? 0) / n;
    const [vA, vB, rodadas, varrida] = serieExata(r, ro(l.finsVitoriaA), so(l.finsVitoriaA), ro(l.finsVitoriaB), so(l.finsVitoriaB));
    rod += rodadas; seg += rodadas * (l.duracaoMedia + PAUSA_S); varr += varrida;
    fav += l.vitoriasA === l.vitoriasB ? 0.5 : (l.vitoriasA > l.vitoriasB ? vA : vB) / (vA + vB || 1);
  }
  const n = conf.length;
  console.log(
    `${r.nome}: ${(rod / n).toFixed(2)} rodadas · série ~${(seg / n).toFixed(0)} s (rodadas + ${PAUSA_S} s de pausa) · quem vence mais rodadas vence a série ${
      ((100 * fav) / n).toFixed(0)
    }% · varrida ${
      ((100 * varr) / n).toFixed(0)
    }%`
  );
}
const lm = conf.map((l) => l.vitoriasA / ((l.vitoriasA + l.vitoriasB) || 1)).map((p) => Math.max(p, 1 - p));
console.log(`(a rodada: o lado mais forte vence ${((100 * lm.reduce((s, x) => s + x, 0)) / lm.length).toFixed(0)}% das rodadas decididas, média dos pares)`);

// 2) relógio
let sd = 12345; const rnd = (): number => { sd = (Math.imul(sd, 1664525) + 1013904223) >>> 0; return sd / 4294967296; };
const todos = (JSON.parse(readFileSync(arqMed, 'utf8')) as Medida[]).filter((m) => m.estadio === 'bb10');
const pares = new Map<string, Medida[]>(); todos.forEach((m) => { const k = [m.a, m.b].sort().join('|'); pares.set(k, [...(pares.get(k) ?? []), m]); });
console.log(
  `\n## 2) com relógio da rodada, reamostrando ${
    todos.length
  } duelos de ${pares.size} pares (amostra enviesada para extremos; compare só entre as linhas daqui)\n`
);
const rodada = (m: Medida, A: string, cap: number): { lado: 'A' | 'B' | null; fim: string; dur: number } => {
  let v = m.vencedor, fim = m.fim, dur = m.duracao;
  if (cap && dur > cap) {
    const b = m.barra[Math.round(cap / 0.25) - 1], d = b ? b[0] - b[1] : 0; v = Math.abs(d) < 0.03 ? null : d > 0 ? 0 : 1; fim = 'relogio'; dur = cap;
  }
  return { lado: v === null ? null : ((v === 0 ? m.a : m.b) === A ? 'A' : 'B'), fim, dur };
};
const CASOS: [string, Regra, number][] = [
  ['hoje (sem relógio)', REGRAS[0]!, 0], ['3 pts + relógio 25 s', REGRAS[0]!, 25], ['melhor de 3 (2 pts)', REGRAS[1]!, 0],
  ['melhor de 3 + relógio 20 s', REGRAS[1]!, 20], ['melhor de 3 + relógio 30 s', REGRAS[1]!, 30],
];
for (const [nome, r, cap] of CASOS) {
  let ser = 0, rodT = 0, fav = 0, varr = 0, n = 0, capados = 0, total = 0;
  for (const [k, ms] of pares) {
    const A = k.split('|')[0]!, base = ms.map((m) => rodada(m, A, cap));
    const favA = base.filter((x) => x.lado === 'A').length >= base.filter((x) => x.lado === 'B').length;
    for (let i = 0; i < 2000; i++) {
      let a = 0, b = 0, rr = 0, t = 0;
      while (a < r.alvo && b < r.alvo && rr < 40) {
        const x = base[Math.floor(rnd() * base.length)]!; rr++; t += x.dur + PAUSA_S; total++; if (x.fim === 'relogio') capados++;
        const p = x.fim === 'ring-out' ? r.ro : 1; if (x.lado === 'A') a += p; else if (x.lado === 'B') b += p;
      }
      const ven = a >= r.alvo ? 'A' : b >= r.alvo ? 'B' : null;
      ser += t; rodT += rr; n++; if (ven === (favA ? 'A' : 'B')) fav++; if (ven && Math.min(a, b) === 0) varr++;
    }
  }
  console.log(
    `${nome}: ${(rodT / n).toFixed(2)} rodadas · série ~${(ser / n).toFixed(0)} s · favorito vence ${((100 * fav) / n).toFixed(0)}% · varrida ${
      ((100 * varr) / n).toFixed(0)
    }% · rodadas pelo relógio ${
      ((100 * capados) / total).toFixed(0)
    }%`
  );
}
