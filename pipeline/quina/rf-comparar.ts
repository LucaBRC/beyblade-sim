// claude---(assets-medida)
// As três malhas de RF lado a lado (asset ikpoo, Hjekydell, WeldedMetal): raio externo, a_face, planaridade e relevo da face por anel.
//   node pipeline/quina/rf-comparar.ts     Só leitura.
import { FONTES_PONTA, triangulosDa } from './fontes.ts';
import { FONTES_ASSETS, triangulosDaPonta } from './fontes-assets.ts';
import { distancias } from './identidade.ts';
import { medirPonta } from './medir.ts';
import { planaridade } from './plano.ts';
import { verticesUnicos } from './vertices.ts';
import type { Eixo } from './vertices.ts';

const n = (x: number, d = 2) => (Number.isFinite(x) ? x.toFixed(d) : '—');
const ANEIS = [0.5, 1, 1.5, 2, 2.5, 3];

function linha(nome: string, tri: Float64Array, eixo: Eixo): string {
  const r = medirPonta(tri, eixo, false, null);
  const { v } = verticesUnicos(tri, eixo);
  const pl = planaridade(v, r.rExt - 0.4);
  const sup = (tol: number) => r.suportes.find((s) => s.tol === tol)!.s.media;
  const relevo = ANEIS.map((a, i) => {
    const b = v.filter((p) => p.r >= (i ? ANEIS[i - 1]! : 0) && p.r < a && p.y <= 1);
    return b.length ? `${n(Math.min(...b.map((p) => p.y)), 2)}–${n(Math.max(...b.map((p) => p.y)), 2)} (${b.length})` : '—';
  });
  return `| ${nome} | ${n(r.rExt, 3)} | ${n(sup(0.01))} / ${n(sup(0.05))} | ${
    pl ? `${n(pl.rms, 3)} / ${n(pl.yMax, 2)} (${pl.n})` : '—'
  } | ${n(r.quina.janelas[0]!.maxAresta, 3)} | ${relevo.join(' · ')} |`;
}

const rf = FONTES_ASSETS.find((f) => f.id === 'rf-asset')!;
const fp = (id: string) => FONTES_PONTA.find((f) => f.id === id)!;
console.log('| RF | r externo | a_face (0,01 / 0,05) | face: resíduo do plano / desnível (vértices) | maior aresta na quina | y mín–máx dos vértices por anel de r (≤ 0,5 / 1 / 1,5 / 2 / 2,5 / 3) |\n|---|---|---|---|---|---|');
console.log(linha('asset ikpoo (Storm Pegasus.stl)', triangulosDaPonta(rf), 'caixa'));
console.log(linha('Hjekydell (A-Rubber_Flat)', triangulosDa(fp('rf')), 'caixa'));
console.log(linha('WeldedMetal (BO_RF_rubber_v22)', triangulosDa(fp('rf-wm')), 'caixa'));

// Controle: os vértices do asset estão sobre a superfície do Hjekydell ou só perto, porque ela tem dezenas de milhares de vértices?
// Se a mediana da distância sobe quando o asset é deslocado de 0,1 mm, ele está sobre a superfície (cópia decimada ou mesma origem).
const yr = (t: Float64Array, eixo: Eixo) => verticesUnicos(t, eixo).v.filter((p) => p.y < 3).map((p) => [p.y, p.r] as const);
const A = yr(triangulosDaPonta(rf), 'caixa');
console.log('\n| asset RF deslocado | contra Hjekydell: mediana / p90 (mm) | contra WeldedMetal: mediana / p90 |\n|---|---|---|');
for (const [nome, dy, dr] of [['nada', 0, 0], ['y + 0,10', 0.1, 0], ['r + 0,10', 0, 0.1], ['y − 0,10', -0.1, 0]] as const) {
  const col = (id: string) => {
    const d = distancias(A.map((p) => [p[0] + dy, p[1] + dr] as const), yr(triangulosDa(fp(id)), 'caixa'), 0.5).sort((x, y) => x - y);
    return `${n(d[d.length >> 1]!, 3)} / ${n(d[Math.floor(d.length * 0.9)]!, 3)}`;
  };
  console.log(`| ${nome} | ${col('rf')} | ${col('rf-wm')} |`);
}
