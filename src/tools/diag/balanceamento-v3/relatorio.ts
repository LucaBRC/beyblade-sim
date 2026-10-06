// claude---(balanceamento-v3)
// Resume os JSON de medir.ts lado a lado: taxa por bey (topo e fundo), pares 100–0, duração (média, p50), ring-out × sleep-out.
//   node src/tools/diag/balanceamento-v3/relatorio.ts <nome> <nome> … [--md saida.md]
// Taxa = (vitórias + ½ empates)/duelos do bey, sem espelhos; "100–0" = par em que um lado ganhou todos os duelos que o par teve.
import { readFileSync, writeFileSync } from 'node:fs';
import type { Duelo } from './trabalhador.ts';

interface Medida {
  nome: string; carimbo: { commit?: string; sujo?: boolean } | string; recuo: number; inclinacao: number; elastico?: number; teto?: number; sementes: number;
  cpuS: number; relogioS: number; cortado: boolean; duelos: Duelo[]
}
const args = process.argv.slice(2), iMd = args.indexOf('--md'), saidaMd = iMd >= 0 ? args[iMd + 1]! : null;
const nomes = args.filter((a, i) => !a.startsWith('--') && (iMd < 0 || i !== iMd + 1));
const ler = (n: string): Medida => JSON.parse(readFileSync(`docs/medidas/balanceamento-v3/${n}.json`, 'utf8')) as Medida;
const pct = (x: number) => `${(100 * x).toFixed(0)}%`, curto = (id: string) => id.replace(/-[a-z0-9]*\d[a-z0-9-]*$/i, '');
const mediana = (xs: number[]) => {
  const s = [...xs].sort((a, b) => a - b); return s.length ? (s.length % 2 ? s[(s.length - 1) / 2]! : (s[s.length / 2 - 1]! + s[s.length / 2]!) / 2) : 0;
};

export function resumo(m: Medida) {
  const por = new Map<string, { v: number; n: number }>(), pares = new Map<string, { a: number; b: number; n: number }>();
  for (const d of m.duelos) {
    const p = pares.get(`${d.a}|${d.b}`) ?? { a: 0, b: 0, n: 0 };
    p.n++; if (d.vencedor === d.a) p.a++; else if (d.vencedor === d.b) p.b++; pares.set(`${d.a}|${d.b}`, p);
    for (const id of [d.a, d.b]) {
      const x = por.get(id) ?? { v: 0, n: 0 }; x.n++; x.v += d.vencedor === id ? 1 : d.vencedor === null ? 0.5 : 0; por.set(id, x);
    }
  }
  const taxas = [...por].map(([id, x]) => ({ id, taxa: x.v / x.n, n: x.n })).sort((a, b) => b.taxa - a.taxa);
  const completos = [...pares].filter(([, p]) => p.n >= m.sementes);
  const cem = completos.filter(([, p]) => p.a === p.n || p.b === p.n);
  const dur = m.duelos.map((d) => d.duracao), fins = (f: string) => m.duelos.filter((d) => d.fim === f).length / Math.max(1, m.duelos.length);
  return {
    taxas, paresCompletos: completos.length, cem: cem.length, durMedia: dur.reduce((a, b) => a + b, 0) / Math.max(1, dur.length), durP50: mediana(dur),
    ring: fins('ring-out'), sleep: fins('sleep-out'), outros: 1 - fins('ring-out') - fins('sleep-out')
  };
}

if (nomes.length) {
  const ms = nomes.map(ler), rs = ms.map(resumo);
  const sha = (m: Medida) => (typeof m.carimbo === 'string' ? m.carimbo : `${m.carimbo.commit ?? '?'}${m.carimbo.sujo ? '*' : ''}`);
  const linhas: string[] = [`| config | carimbo | duelos | recuo | inclinação | elástico (κ; teto) | pares 100–0 | maior taxa (bey) | menor taxa (bey) | beys > 80% | duração média | p50 | ring-out | sleep-out | outros | CPU (s) |`, `|---|---|--:|--:|--:|--:|--:|---|---|--:|--:|--:|--:|--:|--:|--:|`];
  ms.forEach(
    (m, k) => {
      const r = rs[k]!, t = r.taxas, topo = t[0], fundo = t[t.length - 1];
      linhas.push(
        `| ${m.nome} | ${sha(m)} | ${m.duelos.length} | ${m.recuo} | ${m.inclinacao} | ${m.elastico ?? 0}${
          m.elastico ? `; ${m.teto}` : ''
        } | ${r.cem}/${r.paresCompletos} | ${
          topo ? `${pct(topo.taxa)} (${curto(topo.id)})` : '-'
        } | ${
          fundo ? `${pct(fundo.taxa)} (${curto(fundo.id)})` : '-'
        } | ${
          t.filter((x) => x.taxa > 0.8).length
        } | ${r.durMedia.toFixed(1)} s | ${r.durP50.toFixed(1)} s | ${pct(r.ring)} | ${pct(r.sleep)} | ${pct(r.outros)} | ${m.cpuS.toFixed(0)} |`
      );
    }
  );
  const ids = [...new Set(rs.flatMap((r) => r.taxas.map((x) => x.id)))].sort(
    (a, b) => (rs[0]!.taxas.find((x) => x.id === b)?.taxa ?? 0) - (rs[0]!.taxas.find((x) => x.id === a)?.taxa ?? 0)
  );
  linhas.push('', `| bey | ${ms.map((m) => m.nome).join(' | ')} |`, `|---|${ms.map(() => '--:').join('|')}|`);
  for (const id of ids) linhas.push(
    `| ${id} | ${rs.map((r) => { const x = r.taxas.find((y) => y.id === id); return x ? `${pct(x.taxa)} (${x.n})` : '-'; }).join(' | ')} |`
  );
  const texto = linhas.join('\n');
  console.log(texto);
  if (saidaMd) writeFileSync(saidaMd, texto + '\n');
}
