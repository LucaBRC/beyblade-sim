// claude---(diag-rf)
// Diagnóstico da trajetória de um bey sozinho no BB-10 (o mesmo lançamento do rodarSolo), tick a tick
// numa janela: geometria da ponta, deslizamento, Contensou, impulsos por contato, órbita e orçamento do giro.
// uso: node src/tools/diag/diag-rf.ts <bey> [--semente 1] [--de 1] [--ate 2] [--serie 20] [--subjanela 500] [--sem-crista|--ressalto] [--centro15]
// (de/ate em segundos; --serie: imprime uma linha a cada N ticks, 0 = só o resumo)

import { carregarDadosNode } from '../node/carregar-dados.ts';
import { bancadaVariante } from './variante.ts';
import type { Variante } from './variante.ts';
import { carimbar, rotulo } from '../carimbo/carimbo.ts';
import { DT } from '../../sim/mundo.ts';
import { rastrearSolo } from './corrida.ts';
import { resumir } from './resumo.ts';
import { porRegiao } from './regioes.ts';
import { direcoes } from './direcao.ts';
import { causas } from './causas.ts';

const args = process.argv.slice(2);
const opcao = (nome: string, padrao: number): number => {
  const i = args.indexOf(`--${nome}`);
  return i >= 0 ? Number(args[i + 1]) : padrao;
};
const bey = args[0] ?? 'storm-pegasus-105rf';
const semente = opcao('semente', 1), de = Math.round(opcao('de', 1) / DT), ate = Math.round(opcao('ate', 2) / DT), cada = opcao('serie', 20);

// --sem-crista / --ressalto: contrafactuais só do diagnóstico, em memória (variante.ts; o dado não muda)
const variante: Variante = args.includes('--sem-crista') ? 'sem-crista' : args.includes('--ressalto') ? 'ressalto' : 'dado';
const banc = bancadaVariante(await carregarDadosNode(), variante);
const spec = banc.spec(bey);
const centro15 = args.includes('--centro15'); // o lançamento do comportamento 12 (do centro, 15°, parado)
const { ticks, mundo, mesmoHash: mesmo } = rastrearSolo(banc, bey, semente, de, ate, centro15);
const c = mundo.corpos[0]!;

const f = (x: number, d = 1) => (Number.isFinite(x) ? x.toFixed(d) : String(x));
console.log(`${rotulo(carimbar())} ${bey}${
  variante === 'dado' ? '' : ` [${variante}]`
}${centro15 ? ' [do centro a 15°]' : ''} semente ${semente}, janela ${f(de * DT, 2)}–${f(ate * DT, 2)} s, ` +
  `${ticks.length} ticks; hash igual ao rodarSolo: ${mesmo}; I3 ${spec.I3.toExponential(3)} kg·m², m ${(spec.massa * 1000).toFixed(1)} g, ` +
  `ponta ${spec.ponta.forma} a ${(spec.ponta.raio * 1000).toFixed(3)} mm μ ${spec.ponta.atrito.toFixed(2)} raioGiro ${
    (spec.ponta.raioGiro * 1000).toFixed(3)
  } mm ` +
  `k ${f(spec.ponta.rigidezInclinacao, 3)} N·m/rad`); // claude---(ponta-johnson) no lugar do ângulo de transição
if (!mesmo) throw new Error('a corrida do diagnóstico não é a do rodarSolo');

if (cada > 0) {
  console.log('t(s)  r(mm) y(mm) vr vt(m/s) | fundo r(mm) folga(mm) n_r | pen real/modelo (mm) | incV incN(°) eixo→(r,t) | t desloc(r,t mm) | desliz(r,t m/s) giroAx(r,t) cm(r,t) | u F̂ M̂ | ' +
    'Fp(r,t N) Np(N) | Nroda Froda(r,t) | rpm');
  for (const k of ticks) {
    if ((k.tick - de) % cada !== 0) continue;
    const p = k.ponta, ro = k.roda;
    const g = (x: number) => f((x * 180) / Math.PI, 1);
    console.log([
      f(k.tick * DT, 3), f(Math.hypot(k.p.x, k.p.z) * 1000, 0), f(k.p.y * 1000, 1), f(k.vcm.r, 2), f(k.vcm.t, 2), '|',
      f(k.fundo.r * 1000, 1), f(k.fundo.folga * 1000, 2), f(k.fundo.nR, 3), '|', f(k.penReal * 1000, 3), f(k.penModelo * 1000, 3), '|',
      g(k.incVertical), g(k.incNormal), `(${f(k.ladoEixo.r, 2)},${f(k.ladoEixo.t, 2)})`, '|',
      p ? `${f(p.t, 2)} (${f(p.desloc.r * 1000, 2)},${f(p.desloc.t * 1000, 2)})` : 'sem ponta', '|',
      p ? `(${f(p.desliz.r, 2)},${f(p.desliz.t, 2)}) (${f(p.deGiroAxial.r, 2)},${f(p.deGiroAxial.t, 2)}) (${f(p.deCm.r, 2)},${f(p.deCm.t, 2)})` : '', '|',
      p ? `${f(p.u, 2)} ${f(p.F, 3)} ${f(p.M, 3)}` : '', '|',
      p ? `(${f(p.JtRT.r / DT, 3)},${f(p.JtRT.t / DT, 3)}) ${f(p.imp.jn / DT, 3)}` : '', '|',
      ro ? `${f(ro.imp.jn / DT, 3)} (${f(ro.JtRT.r / DT, 3)},${f(ro.JtRT.t / DT, 3)}) ${ro.material}@${f(ro.rPonto * 1000, 0)}` : '-', '|',
      f((Math.abs(k.giro) * 60) / (2 * Math.PI), 0),
    ].join(' '));
  }
}
// r(t) a cada 0,1 s e o tempo com o centro de massa entre 115 e 130 mm (crista e vale atrás dela)
const rs = ticks.map((k) => Math.hypot(k.p.x, k.p.z) * 1000);
console.log(`r(t) a cada 0,1 s (mm): ${rs.filter((_, i) => i % 200 === 0).map((r) => r.toFixed(0)).join(' ')}`);
console.log(`tempo com r em 115–130 mm: ${f((100 * rs.filter((r) => r >= 115 && r <= 130).length) / (rs.length || 1), 0)}% da janela; ` +
  `r médio ${f(rs.reduce((a, b) => a + b, 0) / (rs.length || 1), 0)} mm; fim: ${c.ativo ? 'girando' : 'parou/saiu'} aos ${f(mundo.tick * DT, 2)} s`);
const sub = opcao('subjanela', 0);
for (
  const linha of [...resumir(ticks, spec), ...porRegiao(ticks, spec.massa), ...causas(ticks, spec), ...(sub > 0 ? direcoes(ticks, sub) : [])]
) console.log(linha);
