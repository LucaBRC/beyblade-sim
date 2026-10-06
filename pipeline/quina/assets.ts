// claude---(assets-medida)
// Mede as pontas dos modelos de fã (a_face, r_q, raio externo, planaridade, θ*) com as ferramentas da quina. Só medição.
//   node pipeline/quina/assets.ts [--saida <pasta>] [--spec <specs.json>] [--so <id>]
// Escreve <id>.svg e resultados-assets.json em `mockups-arte/quina/assets`; compara com o resultados.json do dump em `mockups-arte/quina`.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { ACERVO } from '../fontes.ts';
import { FONTES_ASSETS, triangulosDaPonta } from './fontes-assets.ts';
import { medirPonta } from './medir.ts';
import type { Resultado, SpecPonta } from './medir.ts';
import { planaridade } from './plano.ts';
import { desenharSvg } from './svg.ts';
import { verticesUnicos } from './vertices.ts';

const arg = (nome: string): string | undefined => {
  const i = process.argv.indexOf(`--${nome}`);
  return i >= 0 ? process.argv[i + 1] : undefined;
};
const BASE = join(ACERVO, 'mockups-arte/quina');
const SAIDA = arg('saida') ?? join(BASE, 'assets');
const specs: Record<string, SpecPonta> = JSON.parse(readFileSync(arg('spec') ?? join(BASE, 'specs.json'), 'utf8'));
const dumpRes: Record<string, Resultado> = existsSync(join(BASE, 'resultados.json')) ? JSON.parse(readFileSync(join(BASE, 'resultados.json'), 'utf8')) : {};
const n = (x: number | null | undefined, d = 2) => (x === null || x === undefined || !Number.isFinite(x) ? '—' : x.toFixed(d));
mkdirSync(SAIDA, { recursive: true });

const linhas: string[] = [];
const todos: Record<string, unknown> = {};
for (const f of FONTES_ASSETS) {
  if (arg('so') && arg('so') !== f.id) continue;
  const spec = specs[f.bey]!;
  const tri = triangulosDaPonta(f);
  const r = medirPonta(tri, 'caixa', false, spec);
  const { v } = verticesUnicos(tri, 'caixa');
  const pl = planaridade(v, r.rExt - 0.4);
  const q = r.quina, ja = q.janelas[0]!, t = r.theta!;
  const s = (tol: number) => r.suportes.find((x) => x.tol === tol)!.s;
  const d = f.dump ? dumpRes[f.dump.replace(/^BO_/, '').toLowerCase()] : undefined;
  const sd = d?.suportes.find((x) => x.tol === 0.05)?.s.media;
  const res = !q.resolvida ? `não resolvida (r_q < ${n(q.limiteSup, 2)})` : q.concordam ? `r_q = ${n(ja.circulo!.R)}` : 'não circular';
  console.log(`\n## ${f.id}: ${f.rotulo} [${f.nota}] (${r.nVertices} vértices)`);
  console.log(
    `- r externo ${n(r.rExt, 3)} mm · a_face média (tol 0,01 / 0,05): ${
      n(s(0.01).media, 3)
    } / ${n(s(0.05).media, 3)} (min–max 0,05: ${n(s(0.05).min)}–${n(s(0.05).max)}; ${s(0.05).n} vértices no plano)`
  );
  console.log(
    `- face (r < ${n(r.rExt - 0.4)}, y ≤ 0,5): ${
      pl ? `${pl.n} vértices, resíduo do plano ${n(pl.rms, 3)} mm, inclinação ${n(pl.inclinacao)}°, desnível até ${n(pl.yMax, 3)} mm` : 'poucos vértices'
    }`
  );
  console.log(`- quina: ${res}; maior aresta na janela ${n(ja.maxAresta, 3)} mm; aresta do flanco ${n(q.flanco, 3)} mm`);
  console.log(
    `- θ* (k = ${n(t.k, 3)}, l = ${n(t.l)} mm${
      f.doSpec ? '' : '; inércia emprestada'
    }): r externo ${n(t.comRExt)}°; a_face(0,01) ${
      n(t.comAFace[1]!.graus)
    }°; a_face(0,05) ${n(t.comAFace[3]!.graus)}°; autoconsistente ${n(t.auto?.graus)}°; ponta.raio do spec ${
      f.doSpec ? `${n(spec.raio * 1e3, 3)} mm → ${n(t.comRaioSpec)}°` : '—'
    }`
  );
  if (d) console.log(`- dump (${f.dump}): r externo ${n(d.rExt, 3)}; a_face(0,05) ${n(sd, 3)}`);
  linhas.push(
    `| ${f.id}${
      f.doSpec ? '' : ' (comparação)'
    } | ${n(r.rExt, 3)} | ${n(s(0.01).media)} | ${n(s(0.05).media)} | ${
      pl ? n(pl.rms, 3) : '—'
    } | ${res} | ${n(ja.maxAresta, 3)} | ${n(t.comRExt)} / ${n(t.comAFace[1]!.graus)} / ${n(t.comAFace[3]!.graus)} / ${n(t.auto?.graus)} | ${
      d ? `${n(d.rExt, 3)} / ${n(sd, 3)}` : '—'
    } |`
  );
  todos[f.id] = { ...r, planaridade: pl, dump: f.dump };
  writeFileSync(join(SAIDA, `${f.id}.svg`), desenharSvg({
    titulo: `${f.rotulo}: perfil do fundo e quina (modelo de fã)`,
    linhas: [
      `a_face média (tol 0,01 / 0,05): ${n(s(0.01).media)} / ${n(s(0.05).media)} mm · r externo ${n(r.rExt)} mm · ${
        f.doSpec ? `ponta.raio ${n(spec.raio * 1e3, 3)} mm` : 'fora do spec'
      }`,
      res + (pl ? ` · plano da face: resíduo ${n(pl.rms, 3)} mm` : '')
    ],
    nuvem: r.nuvem, perfil: r.perfil, quina: q, aFace: r.suportes.map(({ tol, s: sp }) => ({ tol, a: sp.media })), raioSpec: f.doSpec ? spec.raio * 1e3 : 0,
  }));
}
console.log('\n| ponta | r externo | a_face(0,01) | a_face(0,05) | resíduo do plano | quina | maior aresta | θ*: r ext / a_face(0,01) / a_face(0,05) / autoconsistente (°) | dump: r ext / a_face(0,05) |\n|---|---|---|---|---|---|---|---|---|');
console.log(linhas.join('\n'));
writeFileSync(join(SAIDA, 'resultados-assets.json'), JSON.stringify(todos, (_k, x) => (typeof x === 'number' && !Number.isFinite(x) ? null : x)));
