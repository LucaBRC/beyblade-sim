// claude---(triangulo-tipos)
// Do conjunto de duelos ao resumo em Markdown: taxa por seta, como cada lado vence, duração, ranking por bey.
import { EXTRAS, SETAS, type Tipo } from './elenco.ts';
import type { Duelo } from './trabalhador.ts';

const pct = (x: number): string => `${(100 * x).toFixed(1)}%`;
const mediana = (v: number[]): number => {
  const s = [...v].sort((x, y) => x - y); return s.length ? (s.length % 2 ? s[(s.length - 1) / 2]! : (s[s.length / 2 - 1]! + s[s.length / 2]!) / 2) : 0;
};

/** taxa do tipo `ta` contra `tb`: (vitórias + ½ empates) ÷ duelos */
export function taxaSeta(d: readonly Duelo[], ta: Tipo, tb: Tipo): number {
  const x = d.filter((e) => e.ta === ta && e.tb === tb);
  return x.reduce((s, e) => s + e.vencedorA, 0) / (x.length || 1);
}
/** taxa de cada bey do elenco contra todos os outros duelos dele (o teto de ~85% do brief) */
export function porBey(d: readonly Duelo[]): [string, number, number][] {
  const m = new Map<string, [number, number]>();
  for (const e of d) for (
    const [id, v] of [[e.a, e.vencedorA], [e.b, 1 - e.vencedorA]] as const
  ) { const t = m.get(id) ?? [0, 0]; t[0] += v; t[1]++; m.set(id, t); }
  return [...m].map(([id, [v, n]]): [string, number, number] => [id, v / n, n]).sort((x, y) => y[1] - x[1]);
}

export function resumir(d: readonly Duelo[], titulo: string): string {
  const L = [
    `# Triângulo dos tipos — ${titulo}`, '',
    `${d.length} duelos. Taxa = (vitórias + ½ empates) ÷ duelos do primeiro tipo contra o segundo; meta das três setas: 55–65%.`, ''
  ];
  L.push(
    '| seta | taxa | duelos | duração mediana | ring-out | sleep-out | teto/outros | como o vencedor ganha (duração mediana) |',
    '|---|---|---|---|---|---|---|---|'
  );
  for (const [ta, tb] of [...SETAS, ...EXTRAS]) {
    const x = d.filter((e) => e.ta === ta && e.tb === tb);
    if (!x.length) continue;
    const n = (f: string) => x.filter((e) => e.fim === f).length / x.length;
    const gan = (e: Duelo) => (e.vencedorA === 1 ? 'a' : e.vencedorA === 0 ? 'b' : '');
    const venc = x.filter((e) => e.vencedorA !== 0.5), ro = venc.filter((e) => e.fim === 'ring-out').length,
    so = venc.filter((e) => e.fim === 'sleep-out').length;
    void gan;
    L.push(
      `| ${ta} > ${tb} | ${pct(taxaSeta(d, ta, tb))} | ${x.length} | ${
        mediana(x.map((e) => e.duracao)).toFixed(1)
      } s | ${pct(n('ring-out'))} | ${pct(n('sleep-out'))} | ${
        pct(1 - n('ring-out') - n('sleep-out'))
      } | ring-out ${ro}, sleep-out ${so} de ${venc.length} decididos |`
    );
  }
  const tri = d.filter((e) => SETAS.some(([a, b]) => a === e.ta && b === e.tb));
  L.push('', `Mediana de duração nas três setas: **${mediana(tri.map((e) => e.duracao)).toFixed(1)} s** (meta ≥ 8 s).`, '');
  L.push(
    '## Quem vence como (o tipo esperado vencedor de cada seta)', '',
    '| seta | vitórias do tipo | por ring-out | por sleep-out | por outro | vitórias do contrário | por ring-out | por sleep-out |',
    '|---|---|---|---|---|---|---|---|'
  );
  for (const [ta, tb] of SETAS) {
    const x = d.filter((e) => e.ta === ta && e.tb === tb), c = (v: 0 | 1, f?: string) => x.filter((e) => e.vencedorA === v && (!f || e.fim === f)).length;
    L.push(
      `| ${ta} > ${tb} | ${c(1)} | ${c(1, 'ring-out')} | ${c(1, 'sleep-out')} | ${
        c(1) - c(1, 'ring-out') - c(1, 'sleep-out')
      } | ${c(0)} | ${c(0, 'ring-out')} | ${c(0, 'sleep-out')} |`
    );
  }
  L.push('', '## Taxa por bey (todos os duelos do triângulo dele)', '', '| bey | taxa | duelos |', '|---|---|---|');
  for (const [id, t, n] of porBey(tri)) L.push(`| ${id} | ${pct(t)} | ${n} |`);
  return L.join('\n') + '\n';
}
