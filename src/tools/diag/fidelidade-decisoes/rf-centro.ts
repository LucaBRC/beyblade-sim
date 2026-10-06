// claude---(fidelidade-decisoes)
// Comportamentos 1, 11 e 18 (a RF fica perto do centro): o Pegasus sozinho no BB-10, por semente, com variantes só em memória:
// dado, sem Tornado Ridge, raio da face no topo da faixa (2,05 mm), atrito da ponta × k, raioGiro × k e tracaoPonta (arcade,
// multiplica o limite do atrito de translação). Colunas: r médio 0–5 s (teste 1), r médio 1–10 s (teste 11), pétalas 0–5 s,
// r médio 6–10 s (depois que o giro cai) e r máximo depois de 6 s.
//   node src/tools/diag/fidelidade-decisoes/rf-centro.ts [--bey id] [--sementes 3] [--teto 10] [--so nome,nome]
import { carregarDadosNode } from '../../node/carregar-dados.ts';
import { bancadaVariante } from '../variante.ts';
import type { Variante } from '../variante.ts';
import type { Bancada } from '../../bancada/duelo.ts';
import { lancamento, perturbar } from '../../bancada/lancamentos.ts';
import { criarPrng } from '../../../core/prng.ts';
import { enfileirar, passo, DT } from '../../../sim/mundo.ts';
import { criarMundoDeJogo } from '../../../regras/mundo.ts'; // claude---(a2-ganchos)
import type { BeySpec } from '../../../sim/bey-spec.ts';
import type { RegrasArcade } from '../../../regras/arcade.ts';
import { carimbar, rotulo } from '../../carimbo/carimbo.ts';

const args = process.argv.slice(2);
const op = (n: string, p: string) => { const i = args.indexOf(`--${n}`); return i >= 0 ? args[i + 1]! : p; };
const bey = op('bey', 'storm-pegasus-105rf'), nSem = Number(op('sementes', '3')), teto = Number(op('teto', '10'));
const so = op('so', '').split(',').filter(Boolean);
const dados = await carregarDadosNode();
const bancs: Record<Variante, Bancada> = {
  dado: bancadaVariante(dados, 'dado'), 'sem-crista': bancadaVariante(dados, 'sem-crista'), ressalto: bancadaVariante(dados, 'ressalto')
};

interface Caso { nome: string; v: Variante; mexe?: (s: BeySpec) => BeySpec; arcade?: Partial<RegrasArcade> }
const ponta = (f: (p: BeySpec['ponta']) => Partial<BeySpec['ponta']>) => (s: BeySpec): BeySpec => ({ ...s, ponta: { ...s.ponta, ...f(s.ponta) } });
const casos: Caso[] = [
  { nome: 'dado', v: 'dado' }, { nome: 'sem-crista', v: 'sem-crista' }, { nome: 'ressalto 2,12 mm', v: 'ressalto' },
  { nome: 'face 2,05 mm', v: 'dado', mexe: ponta(() => ({ raio: 0.00205 })) },
  { nome: 'face 1,73 mm', v: 'dado', mexe: ponta(() => ({ raio: 0.00173 })) },
  { nome: 'μ ponta × 1,25', v: 'dado', mexe: ponta((p) => ({ atrito: p.atrito * 1.25 })) },
  { nome: 'μ ponta × 0,75', v: 'dado', mexe: ponta((p) => ({ atrito: p.atrito * 0.75 })) },
  { nome: 'raioGiro × 3', v: 'dado', mexe: ponta((p) => ({ raioGiro: p.raioGiro * 3 })) },
  { nome: 'raioGiro × 0,3', v: 'dado', mexe: ponta((p) => ({ raioGiro: p.raioGiro * 0.3 })) },
  { nome: 'tracaoPonta 1,5', v: 'dado', arcade: { tracaoPonta: 1.5 } }, { nome: 'tracaoPonta 2', v: 'dado', arcade: { tracaoPonta: 2 } },
  { nome: 'tracaoPonta 0,5', v: 'dado', arcade: { tracaoPonta: 0.5 } },
];
const media = (x: number[]) => (x.length ? x.reduce((a, b) => a + b, 0) / x.length : NaN);
function picos(serie: readonly number[], relevo: number): number { // a mesma conta de tests/fidelidade/apoio.ts
  let n = 0, subindo = true, extremo = serie[0] ?? 0;
  for (const x of serie) {
    if (subindo) { if (x > extremo) extremo = x; else if (extremo - x >= relevo) { n++; subindo = false; extremo = x; } }
    else if (x < extremo) extremo = x; else if (x - extremo >= relevo) { subindo = true; extremo = x; }
  }
  return n;
}
console.log(rotulo(carimbar()), `${bey}, ${nSem} sementes, ${teto} s`);
console.log('\nvariante | r 0–5 s (mm) | r 1–10 s (mm) | pétalas 0–5 s | r 6–10 s (mm) | r máx depois de 6 s (mm) | fim');
for (const c of casos) {
  if (so.length && !so.includes(c.nome)) continue;
  const banc = bancs[c.v], spec = c.mexe ? c.mexe(banc.spec(bey)) : banc.spec(bey);
  const linhas = Array.from({ length: nSem }, (_, i) => {
    const s = i + 1;
    const m = criarMundoDeJogo(
      { chao: banc.chao, beys: [spec], semente: s, materiais: banc.materiais, arena: banc.arena, ...(c.arcade ? { arcade: c.arcade } : {}) }
    );
    enfileirar(m, { tick: 0, tipo: 'lancar', corpo: 0, params: perturbar(lancamento(spec, 0, 'normal', banc.omegaLancador), criarPrng(s)) });
    const r05: number[] = [], r110: number[] = [], r610: number[] = [];
    let fim = 'girando';
    while (m.tick * DT < teto) {
      const fatos = passo(m);
      const f = fatos.find((x) => x.tipo === 'saiu' || x.tipo === 'parou');
      if (f) { fim = `${f.tipo} ${(m.tick * DT).toFixed(1)} s`; break; }
      if (m.tick % 10) continue;
      const t = m.tick * DT, r = Math.sqrt(m.corpos[0]!.p.x ** 2 + m.corpos[0]!.p.z ** 2) * 1000;
      if (t <= 5) r05.push(r);
      if (t >= 1) r110.push(r);
      if (t >= 6) r610.push(r);
    }
    return { a: media(r05), b: media(r110), p: picos(r05.map((x) => x / 1000), 0.01), c: media(r610), d: Math.max(0, ...r610), fim };
  });
  const f = (k: 'a' | 'b' | 'c' | 'd') => media(linhas.map((l) => l[k])).toFixed(0);
  console.log(`${c.nome} | ${f('a')} | ${f('b')} | ${linhas.map((l) => l.p).join('/')} | ${f('c')} | ${f('d')} | ${linhas.map((l) => l.fim).join(', ')}`);
}
