// claude---(confrontos)
// Do conjunto de linhas (preset × par) ao resumo em Markdown: ranking, pares 100–0, empate e duração por preset, outliers.
import { PRESETS } from './duelo.ts';
import type { Linha } from './trabalhador.ts';

const pct = (x: number): string => `${(100 * x).toFixed(0)}%`;
interface Placar { id: string; v: number; d: number; e: number; n: number; taxa: number }

/** Vitória conta 1, empate 0,5; o espelho (a = b) fica de fora do ranking. */
export function ranking(linhas: readonly Linha[]): Placar[] {
  const m = new Map<string, Placar>();
  const p = (id: string): Placar => { let x = m.get(id); if (!x) m.set(id, (x = { id, v: 0, d: 0, e: 0, n: 0, taxa: 0 })); return x; };
  for (const l of linhas) {
    if (l.a === l.b) continue;
    const a = p(l.a), b = p(l.b);
    a.v += l.vitoriasA; a.d += l.vitoriasB; b.v += l.vitoriasB; b.d += l.vitoriasA; a.e += l.empates; b.e += l.empates; a.n += l.sementes; b.n += l.sementes;
  }
  for (const x of m.values()) x.taxa = (x.v + 0.5 * x.e) / x.n;
  return [...m.values()].sort((x, y) => y.taxa - x.taxa || x.id.localeCompare(y.id));
}

const tabela = (rs: Placar[]): string => rs.map((x) => `| ${x.id} | ${pct(x.taxa)} | ${x.v}–${x.d}–${x.e} |`).join('\n');

export function resumir(linhas: readonly Linha[], carimbo: string): string {
  const saida = [`# Confrontos — ${carimbo}`, '', 'Taxa = (vitórias + ½ empates) / duelos, sem os espelhos. `burst`: o sim não modela (sempre 0).', ''];
  for (const preset of PRESETS) {
    const ls = linhas.filter((l) => l.preset === preset);
    if (!ls.length) continue;
    const r = ranking(ls), duelos = ls.reduce((s, l) => s + l.sementes, 0);
    const fins = { 'ring-out': 0, 'sleep-out': 0, empate: 0, teto: 0, burst: 0 };
    for (const l of ls) for (const k of Object.keys(fins) as (keyof typeof fins)[]) fins[k] += l.fins[k];
    const dur = ls.reduce((s, l) => s + l.duracaoMedia * l.sementes, 0) / duelos;
    saida.push(`## Preset ${preset}`, '',
      `${ls.length} pares, ${duelos} duelos · empate (sem vencedor) ${
        pct(ls.reduce((n, l) => n + l.empates, 0) / duelos)
      } · duração média ${dur.toFixed(1)} s · fins: ` +
      `ring-out ${pct(fins['ring-out'] / duelos)}, sleep-out ${pct(fins['sleep-out'] / duelos)}, teto ${pct(fins.teto / duelos)}, burst ${fins.burst}`, '');
    const cab = '| bey | taxa | V–D–E |\n|---|---|---|';
    saida.push('### 5 mais fortes', '', cab, tabela(r.slice(0, 5)), '', '### 5 mais fracos', '', cab, tabela(r.slice(-5).reverse()), '');
    const cem = ls.filter((l) => l.a !== l.b && (l.vitoriasA === l.sementes || l.vitoriasB === l.sementes));
    saida.push(`### Pares ${preset} 100–0 (${cem.length} de ${ls.filter((l) => l.a !== l.b).length})`, '',
      cem.map((l) => (l.vitoriasA === l.sementes ? `${l.a} > ${l.b}` : `${l.b} > ${l.a}`)).slice(0, 60).join('; ') || '—', '');
    const outl = ls.filter((l) => l.fins.teto > 0 || l.duracaoMedia < 4).sort((x, y) => y.fins.teto - x.fins.teto);
    saida.push(`### Outliers ${preset}: duelo que bate no teto ou dura em média < 4 s (${outl.length})`, '',
      outl.slice(0, 25).map((l) => `${l.a} × ${l.b}: ${l.duracaoMedia.toFixed(1)} s, ${l.fins.teto} no teto`).join('\n') || '—', '');
  }
  return saida.join('\n') + '\n';
}
