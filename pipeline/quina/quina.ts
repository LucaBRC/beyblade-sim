// claude---(quina-pontas)
// Mede a quina das pontas planas do acervo e desenha o perfil. Só medição: não toca em data/ nem no sim.
//   node pipeline/quina/quina.ts [--spec specs.json] [--saida <pasta>] [--so <id>]
// specs.json vem de `node src/tools/diag/quina/specs.ts <arquivo>` (I1, I3, l e ponta.raio dos beys, em SI).
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { FONTES_PONTA, triangulosDa } from './fontes.ts';
import { medirPonta } from './medir.ts';
import type { SpecPonta } from './medir.ts';
import type { Resultado } from './medir.ts';
import { desenharSvg } from './svg.ts';

const arg = (nome: string): string | undefined => {
  const i = process.argv.indexOf(`--${nome}`);
  return i >= 0 ? process.argv[i + 1] : undefined;
};
const SAIDA = arg('saida') ?? 'D:/beyblade/acervo/mockups-arte/quina';
const arqSpec = arg('spec') ?? join(SAIDA, 'specs.json');
const specs: Record<string, SpecPonta> = existsSync(arqSpec) ? JSON.parse(readFileSync(arqSpec, 'utf8')) : {};
const n = (x: number, d = 3) => (Number.isFinite(x) ? x.toFixed(d) : '∞');
mkdirSync(SAIDA, { recursive: true });

const linhas: string[] = [];
const todos: Record<string, Resultado> = {};
for (const f of FONTES_PONTA) {
  if (arg('so') && arg('so') !== f.id) continue;
  const spec = specs[f.bey] ?? null;
  const rSpec = spec && f.doSpec ? spec.raio * 1e3 : null; // ponta.raio só vale para a ponta do spec
  const r = medirPonta(triangulosDa(f), f.eixo, f.revolucao, spec);
  todos[f.id] = r;
  const q = r.quina, ja = q.janelas[0]!, jb = q.janelas[1]!, t = r.theta;
  const sup = (tol: number) => r.suportes.find((s) => s.tol === tol)!.s;
  const circ = (j: typeof ja) => (
    j.circulo ? `R=${n(j.circulo.R)} rms=${
      n(j.circulo.rms, 4)
    } n=${j.circulo.n} centro=(${n(j.circulo.cr)}, ${n(j.circulo.cy)}) maior aresta=${n(j.maxAresta)}` : 'sem ajuste (< 3 pontos)'
  );
  console.log(`\n## ${f.id}: ${f.rotulo}  [${f.nota}]  (${r.nVertices} vértices)`);
  console.log(
    `- r externo (y ≤ 1 mm): ${n(r.rExt)} mm; pé da parede em y = ${n(q.pe[1])} mm; ponta.raio do spec: ${
      rSpec === null ? '— (ponta fora do spec)' : n(rSpec)
    } mm`
  );
  console.log('- a_face por tolerância (suporte por azimute: min / média / max; maior raio de vértice):');
  for (const { tol, s } of r.suportes) console.log(`  - tol ${tol} mm: ${n(s.min)} / ${n(s.media)} / ${n(s.max)}; rMax ${n(s.rMax)}; ${s.n} vértices`);
  console.log('- cobertura do círculo por triângulos planos, por anel de 0,25 mm (tol 0,005 / 0,01 / 0,02 / 0,05):');
  r.cobertura[0]!.aneis.forEach(
    ([a, b], i) => console.log(`  - r ${n(a, 2)}–${n(b, 2)}: ${r.cobertura.map((c) => (100 * c.frac[i]!).toFixed(0).padStart(3)).join(' / ')} %`)
  );
  console.log(`- quina, janela ${ja.w} mm: ${circ(ja)}\n- quina, janela ${jb.w} mm: ${circ(jb)}`);
  const veredito = !q.resolvida ? `**quina não resolvida pela malha**: r_q < ${n(q.limiteSup)} mm` : q.concordam ? `resolvida, arco único, r_q = ${
    n(ja.circulo!.R)
  } mm` : `resolvida mas **perfil não circular**: R depende da janela (${
    n(ja.circulo!.R, 2)
  } → ${n(jb.circulo!.R, 2)})`;
  console.log(
    `- espaçamento: maior aresta na janela estreita ${
      n(ja.maxAresta)
    } mm; aresta do flanco no pé ${n(q.flanco)} mm; aresta da parede ${n(q.parede)} mm → ${veredito}`
  );
  if (t) {
    console.log(
      `- θ* (I1/I3 = ${n(t.k)}, l = ${n(t.l, 2)} mm${f.doSpec ? '' : '; inércia emprestada do bey, só comparação'}): ponta.raio ${
        rSpec === null ? '—' : `${n(rSpec, 3)} mm → ${n((t.comRaioSpec), 2)}°`
      }; r externo ${n(t.comRExt, 2)}°; ρ = a_face: ${t.comAFace.map((a) => `tol ${a.tol} ${n(a.graus, 2)}°`).join(', ')}; autoconsistente com o perfil ${
        t.auto ? `${n(t.auto.graus, 2)}° (ρ = ${n(t.auto.rho, 2)} mm)` : 'sem cruzamento'
      }; fórmula fechada com a = tangência ${
        t.fechado ? `${n(t.fechado.a, 3)} mm, r_q ${n(t.fechado.rq, 3)} mm → ${n(t.fechado.graus, 2)}°` : '— (quina sem arco único tangente)'
      }`
    );
  }
  const mid = (tol: number) => n(sup(tol).media, 2);
  const rq = !q.resolvida ? `< ${n(q.limiteSup, 2)} (não resolvida)` : q.concordam ? n(ja.circulo!.R, 2) : `não circular (${
    n(ja.circulo!.R, 2)
  } → ${n(jb.circulo!.R, 2)})`;
  linhas.push(
    `| ${f.id}${f.doSpec ? '' : ' (comparação)'} | ${mid(0.01)} | ${mid(0.05)} | ${rq} | ${n(r.rExt, 2)} | ${
      rSpec === null ? '—' : n(rSpec, 3)
    } | ${n(ja.maxAresta, 3)} | ${
      t ? `${n(t.comAFace[1]!.graus, 2)} / ${n(t.comAFace[3]!.graus, 2)} / ${t.auto ? n(t.auto.graus, 2) : '—'} / ${
        rSpec === null ? '—' : n(t.comRaioSpec, 2)
      }` : '—'
    } |`
  );
  writeFileSync(join(SAIDA, `${f.id}.svg`), desenharSvg({
    titulo: `${f.rotulo}: perfil do fundo e quina`,
    linhas: [
      `a_face média (tol 0,01 / 0,05): ${mid(0.01)} / ${mid(0.05)} mm · r externo ${n(r.rExt, 2)} mm · ponta.raio ${rSpec === null ? '—' : n(rSpec, 3)} mm`,
      veredito.replace(/\*\*/g, '')
    ],
    nuvem: r.nuvem, perfil: r.perfil, quina: q, aFace: r.suportes.map(({ tol, s }) => ({ tol, a: s.media })), raioSpec: rSpec ?? 0,
  }));
}
console.log('\n| ponta | a_face(0,01) | a_face(0,05) | r_q | r externo | ponta.raio | espaçamento (mm) | θ*: a_face(0,01) / a_face(0,05) / autoconsistente / raio atual (°) |\n|---|---|---|---|---|---|---|---|');
console.log(linhas.join('\n'));
writeFileSync(join(SAIDA, 'resultados.json'), JSON.stringify(todos, (_k, v) => (typeof v === 'number' && !Number.isFinite(v) ? null : v)));
