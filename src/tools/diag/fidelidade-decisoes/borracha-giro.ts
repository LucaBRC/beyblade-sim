// claude---(fidelidade-decisoes)
// Comportamento 2: o giro que a L-Drago (lado 1) ganha ou perde por sequência de choque, por par de materiais, com a borracha
// (dado) e com o controle todo de metal, com média, erro padrão (σ/√n) e % de sequências em que ganha. --macio liga o contato macio
// (só em memória). A métrica atual compara as duas médias; com a do controle negativa, "≥ 2×" vale para qualquer média positiva.
//   node src/tools/diag/fidelidade-decisoes/borracha-giro.ts [--sementes 20] [--teto 20] [--macio]
import { carregarDadosNode } from '../../node/carregar-dados.ts';
import { criarBancada, rodarDuelo } from '../../bancada/duelo.ts';
import { comMacioLigado } from '../f2b/ligar-macio.ts';
import type { BeySpec } from '../../../sim/bey-spec.ts';
import { giro } from '../../../sim/corpo.ts';
import type { Mundo } from '../../../sim/mundo.ts';
import type { Fato } from '../../../sim/comandos.ts';
import { carimbar, rotulo } from '../../carimbo/carimbo.ts';

const args = process.argv.slice(2);
const op = (n: string, p: number) => { const i = args.indexOf(`--${n}`); return i >= 0 ? Number(args[i + 1]) : p; };
const [nSem, teto] = [op('sementes', 20), op('teto', 20)];
const dados = await carregarDadosNode();
const banc = criarBancada(args.includes('--macio') ? comMacioLigado(dados) : dados);
const PEG = 'storm-pegasus-105rf', LDR = 'meteo-l-drago-lw105lf';
const metal = (s: BeySpec): BeySpec => (
  { ...s, id: `${s.id}-metal`, contorno: s.contorno.map((f) => ({ ...f, materiais: f.materiais.map((m) => (m === 'borracha' ? 'metal' : m)) })) }
);
interface Seq { par: string; dg: number }
function sequencias(b: string | BeySpec): Seq[] {
  const out: Seq[] = [];
  for (let s = 1; s <= nSem; s++) {
    let antes: number | null = null, aberta: { par: string; g0: number } | null = null;
    rodarDuelo(banc, PEG, b, s, { tetoSegundos: teto, aoPasso: (m: Mundo, fatos: readonly Fato[]) => {
      const g = Math.abs(giro(m.corpos[1]!));
      const fim = !m.emContato.has(1) || !m.corpos[0]!.ativo || !m.corpos[1]!.ativo;
      if (aberta && fim) { out.push({ par: aberta.par, dg: g - aberta.g0 }); aberta = null; }
      const c = fatos.find((f) => f.tipo === 'choque');
      if (c && c.tipo === 'choque' && antes !== null && !aberta) {
        aberta = { par: c.materiais.join('×'), g0: antes };
        if (fim) { out.push({ par: aberta.par, dg: g - antes }); aberta = null; }
      }
      antes = g;
    } });
  }
  return out;
}
const estat = (x: number[]) => {
  const n = x.length, mu = x.reduce((a, b) => a + b, 0) / n;
  const sd = Math.sqrt(x.reduce((a, b) => a + (b - mu) ** 2, 0) / Math.max(1, n - 1));
  return `${mu.toFixed(2)} ± ${(sd / Math.sqrt(n)).toFixed(2)} rad/s (n ${n}, ganha em ${(100 * x.filter((v) => v > 0).length / n).toFixed(0)}%)`;
};
console.log(rotulo(carimbar()), `Pegasus × L-Drago, ${nSem} sementes, ${teto} s${args.includes('--macio') ? ', contato macio LIGADO' : ''}`);
for (const [nome, b] of [['L-Drago com borracha', LDR], ['controle todo de metal', metal(banc.spec(LDR))]] as const) {
  const q = sequencias(b);
  console.log(`\n${nome}: ${estat(q.map((s) => s.dg))}`);
  for (const par of [...new Set(q.map((s) => s.par))].sort()) console.log(`  ${par}: ${estat(q.filter((s) => s.par === par).map((s) => s.dg))}`);
}
