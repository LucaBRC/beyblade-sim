// claude---(fidelidade-decisoes)
// Comportamento 7: os últimos segundos de um bey sozinho, de 0,5 em 0,5 s: giro, inclinação, taxa de precessão do eixo (rad/s,
// azimute do eixo na janela), se a roda raspa o chão e o giro crítico de estabilidade 2·√(m·g·l·I1)/I3 (abaixo dele o pião
// giroscópico deixa de ser estável: é onde a inclinação deveria disparar).
//   node src/tools/diag/fidelidade-decisoes/fim-de-vida.ts <bey> [--semente 1] [--ultimos 12]
import { carregarDadosNode } from '../../node/carregar-dados.ts';
import { criarBancada, rodarSolo } from '../../bancada/duelo.ts';
import { contatoRodaChao } from '../../../sim/contato-roda-chao.ts';
import { eixo, giro } from '../../../sim/corpo.ts';
import { DT, inclinacao } from '../../../sim/mundo.ts';
import { carimbar, rotulo } from '../../carimbo/carimbo.ts';

const args = process.argv.slice(2);
const op = (n: string, p: number) => { const i = args.indexOf(`--${n}`); return i >= 0 ? Number(args[i + 1]) : p; };
const bey = args[0] ?? 'storm-pegasus-105rf', semente = op('semente', 1), ultimos = op('ultimos', 12);
const banc = criarBancada(await carregarDadosNode());
const spec = banc.spec(bey), grau = Math.PI / 180, passo = Math.round(0.5 / DT);
const crit = (2 * Math.sqrt(spec.massa * 9.81 * spec.l * spec.I1)) / spec.I3;
const h: { w: number; inc: number; az: number; toque: boolean; r: number }[] = [];
const solo = rodarSolo(banc, spec, semente, { aoPasso: (m) => {
  const c = m.corpos[0]!;
  if (!c.ativo || m.tick % 100) return;
  const u = eixo(c);
  h.push(
    { w: giro(c), inc: inclinacao(c) / grau, az: Math.atan2(u.z, u.x), toque: contatoRodaChao(c, m.chao) !== null, r: Math.sqrt(c.p.x ** 2 + c.p.z ** 2) * 1e3 }
  );
} });
console.log(
  rotulo(carimbar()),
  `${bey} semente ${semente}: ${
    solo.fim ? (solo.fim.tipo === 'parou' ? solo.fim.motivo : solo.fim.tipo) : 'teto'
  } em ${(solo.ticks * DT).toFixed(1)} s; giro crítico ${crit.toFixed(0)} rad/s (${((crit * 60) / (2 * Math.PI)).toFixed(0)} rpm)`
);
console.log('t (s) | giro (rad/s) | inclinação | precessão (rad/s) | roda no chão | r (mm)');
const por = passo / 100, de = Math.max(por, h.length - Math.round(ultimos / 0.5) * por);
for (let i = de; i < h.length; i += por) {
  let d = h[i]!.az - h[i - por]!.az; d -= 2 * Math.PI * Math.round(d / (2 * Math.PI));
  console.log(
    `${(i * 100 * DT).toFixed(1)} | ${Math.abs(h[i]!.w).toFixed(0)} | ${h[i]!.inc.toFixed(1)}° | ${(d / 0.5).toFixed(1)} | ${
      h.slice(i - por + 1, i + 1).some((x) => x.toque) ? 'sim' : 'não'
    } | ${h[i]!.r.toFixed(0)}`
  );
}
