// claude---(quina-pontas)
// Mede a quina das pontas planas do acervo e desenha o perfil. Só medição: não toca em data/ nem no sim.
//   node pipeline/quina/quina.ts [--spec specs.json] [--saida <pasta>] [--so <id>]
// specs.json vem de `node src/tools/diag/quina/specs.ts <arquivo>` (I1, I3, l e ponta.raio dos beys, em SI).
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { FONTES_PONTA, triangulosDa } from './fontes.ts';
import { medirPonta } from './medir.ts';
import type { Resultado, SpecPonta } from './medir.ts';
import { desenharSvg } from './svg.ts';

const arg = (nome: string): string | undefined => {
  const i = process.argv.indexOf(`--${nome}`);
  return i >= 0 ? process.argv[i + 1] : undefined;
};
const SAIDA = arg('saida') ?? 'D:/beyblade/acervo/mockups-arte/quina';
const specs: Record<string, SpecPonta> = existsSync(arg('spec') ?? join(SAIDA, 'specs.json')) ? JSON.parse(readFileSync(arg('spec') ?? join(SAIDA, 'specs.json'), 'utf8')) : {};
const n = (x: number, d = 3) => (Number.isFinite(x) ? x.toFixed(d) : '∞');
mkdirSync(SAIDA, { recursive: true });

const linhasTabela: string[] = [];
const todos: Record<string, Resultado> = {};
for (const f of FONTES_PONTA) {
  if (arg('so') && arg('so') !== f.id) continue;
  const spec = specs[f.bey] ?? null;
  const t0 = Date.now();
  const r = medirPonta(triangulosDa(f), f.eixo, f.revolucao, spec);
  todos[f.id] = r;
  const q = r.quina, ja = q.janelas[0]!, jb = q.janelas[1]!;
  const sup = (tol: number) => r.suportes.find((s) => s.tol === tol)!.s;
  console.log(`\n## ${f.id}: ${f.rotulo}  [${f.nota}]  (${r.nVertices} vértices, ${(Date.now() - t0) / 1000} s)`);
  console.log(`- r externo (y ≤ 1 mm): ${n(r.rExt)} mm; pé da parede em y = ${n(q.pe[1])} mm; ponta.raio do spec: ${spec ? n(spec.raio * 1e3) : '—'} mm`);
  console.log('- a_face por tolerância (raio de suporte por azimute: min / média / max; maior raio de vértice):');
  for (const { tol, s } of r.suportes) console.log(`  - tol ${tol} mm: ${n(s.min)} / ${n(s.media)} / ${n(s.max)}; rMax ${n(s.rMax)}; ${s.n} vértices`);
  console.log('- cobertura do círculo por triângulos planos, por anel de 0,25 mm (tol 0,005 / 0,01 / 0,02 / 0,05):');
  r.cobertura[0]!.aneis.forEach(([a, b], i) => console.log(`  - r ${n(a, 1)}–${n(b, 1)}: ${r.cobertura.map((c) => (100 * c.frac[i]!).toFixed(0).padStart(3)).join(' / ')} %`));
  const c = (j: typeof ja) => (j.circulo ? `R=${n(j.circulo.R)} rms=${n(j.circulo.rms, 4)} n=${j.circulo.n} centro=(${n(j.circulo.cr)}, ${n(j.circulo.cy)}) maior aresta=${n(j.maxAresta)}` : 'sem ajuste (< 3 pontos)');
  console.log(`- quina, janela ${ja.w} mm: ${c(ja)}\n- quina, janela ${jb.w} mm: ${c(jb)}`);
  console.log(`- aresta do flanco no pé: ${n(q.flanco)} mm; aresta da parede: ${n(q.parede)} mm; ${q.resolvida ? `resolvida, r_q ≈ ${n(q.limiteSup)}` : `**quina não resolvida pela malha**: r_q < ${n(q.limiteSup)} mm`}`);
  if (r.theta) {
    const t = r.theta;
    console.log(`- θ* (I1/I3 = ${n(t.k)}, l = ${n(t.l, 2)} mm): ponta.raio ${n(t.comRaioSpec, 2)}°; r externo ${n(t.comRExt, 2)}°; ${t.comAFace.map((a) => `ρ=a_face(${a.tol}) ${n(a.graus, 2)}° (fechado c/ r_q ${n(a.fechado, 2)}°)`).join('; ')}; autoconsistente com o perfil ${t.auto ? `${n(t.auto.graus, 2)}° (ρ = ${n(t.auto.rho, 2)} mm)` : 'sem cruzamento'}`);
  }
  linhasTabela.push(`| ${f.id} | ${n(sup(0.01).media, 2)} | ${n(sup(0.05).media, 2)} | ${q.resolvida ? n(ja.circulo!.R, 2) : `< ${n(q.limiteSup, 2)} (não resolvida)`} | ${n(r.rExt, 2)} | ${spec ? n(spec.raio * 1e3, 3) : '—'} | ${n(q.limiteSup, 3)} | ${r.theta ? `${n(r.theta.comAFace[1]!.graus, 2)} / ${n(r.theta.comAFace[3]!.graus, 2)} / ${r.theta.auto ? n(r.theta.auto.graus, 2) : '—'} / ${n(r.theta.comRaioSpec, 2)}` : '—'} |`);
  writeFileSync(join(SAIDA, `${f.id}.svg`), desenharSvg({
    titulo: `${f.rotulo}: perfil do fundo e quina`,
    linhas: [`a_face média (tol 0,01 / 0,05): ${n(sup(0.01).media, 2)} / ${n(sup(0.05).media, 2)} mm · r externo ${n(r.rExt, 2)} mm · ponta.raio ${spec ? n(spec.raio * 1e3, 3) : '—'} mm`, q.resolvida ? `quina: r_q ≈ ${n(q.limiteSup, 2)} mm (janela 0,35)` : `quina não resolvida pela malha: r_q < ${n(q.limiteSup, 2)} mm`],
    nuvem: r.nuvem, perfil: r.perfil, quina: q, aFace: r.suportes.map(({ tol, s }) => ({ tol, a: s.media })), raioSpec: spec ? spec.raio * 1e3 : 0,
  }));
}
console.log('\n| ponta | a_face(0,01) | a_face(0,05) | r_q | r externo | ponta.raio | res. (mm) | θ* a_face(0,01) / a_face(0,05) / autoconsistente / raio atual (°) |\n|---|---|---|---|---|---|---|---|');
console.log(linhasTabela.join('\n'));
writeFileSync(join(SAIDA, 'resultados.json'), JSON.stringify(todos, (_k, v) => (typeof v === 'number' && !Number.isFinite(v) ? null : v)));
