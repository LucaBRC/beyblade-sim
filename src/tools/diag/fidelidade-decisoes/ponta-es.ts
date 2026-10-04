// claude---(fidelidade-decisoes)
// Comportamento 16: o que faria o eixo da ES (ponta solta) limitar o torque de giro? Contrafactuais só em memória na Libra
// (solta × presa, 1 a 21 s, perda de giro): raioGiro do chão × k e eixo (μi·ri) no valor de dado ou no piso da faixa.
// O eixo só limita se μi·ri < μ·raioGiro; hoje 0,175 mm × 0,0151 mm (11,6× a mais).
//   node src/tools/diag/fidelidade-decisoes/ponta-es.ts [--sementes 2] [--fatores 1,4,12,20]
import { carregarDadosNode } from '../../node/carregar-dados.ts';
import { criarBancada, rodarSolo } from '../../bancada/duelo.ts';
import type { BeySpec } from '../../../sim/bey-spec.ts';
import { giro } from '../../../sim/corpo.ts';
import { DT } from '../../../sim/mundo.ts';
import { carimbar, rotulo } from '../../carimbo/carimbo.ts';

const args = process.argv.slice(2);
const op = (n: string, p: string) => { const i = args.indexOf(`--${n}`); return i >= 0 ? args[i + 1]! : p; };
const nSem = Number(op('sementes', '2')), fatores = op('fatores', '1,4,12,20').split(',').map(Number);
const dados = await carregarDadosNode();
const banc = criarBancada(dados);
const base = banc.spec('flame-libra-t125es');
const p = base.ponta;
console.log(rotulo(carimbar()), `Libra: atrito ${p.atrito.toFixed(3)}, raioGiro ${(p.raioGiro * 1e3).toFixed(4)} mm, μi ${p.atritoInterno.toFixed(3)}, ri ${(p.raioInterno * 1e3).toFixed(3)} mm`);
const variante = (k: number, eixoMin: boolean, solta: boolean): BeySpec => ({
  ...base, id: `${base.id}-k${k}-${eixoMin ? 'min' : 'dado'}-${solta ? 's' : 'p'}`,
  ponta: { ...p, raioGiro: p.raioGiro * k, solta, ...(eixoMin ? { atritoInterno: 0.05, raioInterno: 0.0005 } : {}) },
});
const perda = (spec: BeySpec): number[] => Array.from({ length: nSem }, (_, i) => {
  let a = NaN, b = NaN;
  rodarSolo(banc, spec, i + 1, { tetoSegundos: 21, aoPasso: (m) => {
    if (m.tick === Math.round(1 / DT)) a = Math.abs(giro(m.corpos[0]!));
    if (m.tick === Math.round(21 / DT)) b = Math.abs(giro(m.corpos[0]!));
  } });
  return a - b;
});
const med = (x: number[]) => x.reduce((s, y) => s + y, 0) / x.length;
console.log('\nfator do raioGiro | eixo | μ·rg (mm) | μi·ri (mm) | perda solta (rad/s) | perda presa | presa/solta');
for (const eixoMin of [false, true]) for (const k of fatores) {
  const v = variante(k, eixoMin, true), q = v.ponta;
  const ps = med(perda(v)), pp = med(perda(variante(k, eixoMin, false)));
  console.log(`${k} | ${eixoMin ? 'piso (0,05 × 0,5 mm)' : 'dado'} | ${(q.atrito * q.raioGiro * 1e3).toFixed(4)} | ${(q.atritoInterno * q.raioInterno * 1e3).toFixed(4)} | ${ps.toFixed(0)} | ${pp.toFixed(0)} | ${(pp / ps).toFixed(3)}×`);
}
