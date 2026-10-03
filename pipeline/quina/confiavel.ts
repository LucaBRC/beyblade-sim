// claude---(assets-medida)
// Quanto dá para confiar num modelo de fã? Cada corpo do bey montado é procurado entre os componentes do dump 3DS (mesmo nº de
// triângulos e mesmas dimensões a 0,1 mm); onde casa, compara os vértices em (y, r). Sem par = peça do próprio autor.
//   node pipeline/quina/confiavel.ts [arquivo relativo a assets-usuario ...]   Só leitura.
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { ACERVO } from '../fontes.ts';
import { juntar, lerObj } from '../malha.ts';
import { corpos } from './componentes.ts';
import type { Corpo } from './componentes.ts';
import { compararYR, paresYR } from './identidade.ts';
import { RAIZ_ASSETS } from './inventario.ts';
import { lerMalhaDoAcervo } from './lerarq.ts';

const DUMP = join(ACERVO, 'dump-3ds/obj/parts');
export const assinaturaDump = (b: Corpo): string => `${b.nTri}|${[0, 1, 2].map((k) => (Math.round((b.max[k]! - b.min[k]!) / 0.1) / 10).toFixed(1)).sort().join('x')}`;

export interface ParDump { readonly parte: string; readonly corpo: Corpo }

/** Componentes (> 20 triângulos) de todas as peças do dump, por assinatura. */
export function tabelaDump(): Map<string, ParDump[]> {
  const tab = new Map<string, ParDump[]>();
  for (const parte of readdirSync(DUMP)) {
    let t: Float64Array;
    try { t = juntar(lerObj(readFileSync(join(DUMP, parte, `${parte}.obj`), 'utf8'))); } catch { continue; }
    for (const corpo of corpos(t)) {
      if (corpo.nTri <= 20) continue;
      const k = assinaturaDump(corpo);
      const l = tab.get(k);
      if (l) l.push({ parte, corpo });
      else tab.set(k, [{ parte, corpo }]);
    }
  }
  return tab;
}

/** Altura e raio máximo (em torno do eixo na origem) de um corpo, mm. `eixoY`: 1 (dump) ou 2 (STL do asset). */
export function altRaio(c: Corpo, eixoY: number): { h: number; r: number } {
  const p = paresYR(c.triangulos, eixoY);
  return { h: Math.max(...p.map((q) => q[0])), r: Math.max(...p.map((q) => q[1])) };
}

const f = (x: number, d = 2) => x.toFixed(d);

export function tabelaDoArquivo(rel: string, tab: Map<string, ParDump[]>): string[] {
  const c = corpos(lerMalhaDoAcervo(join(RAIZ_ASSETS, rel))).filter((b) => b.nTri > 20).sort((a, b) => a.min[2] - b.min[2]);
  return c.filter((b) => b.nTri >= 60).map((b) => {
    const a = altRaio(b, 2);
    const cand = tab.get(assinaturaDump(b)) ?? [];
    if (!cand.length) return `| ${rel.replace(/^.*\//, '')} | ${b.nTri} | z ${f(b.min[2], 1)}…${f(b.max[2], 1)} | ${f(a.h)} | ${f(a.r)} | sem par no dump | — | — | — |`;
    // vários componentes do dump podem ter a mesma assinatura (TR_130 e TR_135, FO_*): vale o de maior fração de vértices iguais
    const melhor = cand.map((par) => ({ par, id: compararYR(b.triangulos, par.corpo.triangulos, 0.01, 1, 2, 1) })).sort((x, y) => y.id.fracao - x.id.fracao)[0]!;
    const d = altRaio(melhor.par.corpo, 1);
    const alias = cand.length > 1 ? ` (+${cand.length - 1} iguais)` : '';
    return `| ${rel.replace(/^.*\//, '')} | ${b.nTri} | z ${f(b.min[2], 1)}…${f(b.max[2], 1)} | ${f(a.h)} | ${f(a.r)} | ${melhor.par.parte}${alias} | ${f(d.h)} / ${f(d.r)} | ${f(a.h - d.h, 3)} / ${f(a.r - d.r, 3)} | ${(100 * melhor.id.fracao).toFixed(0)} % (pior ${f(melhor.id.max, 3)}) |`;
  });
}

/** Peças do dump que casam com os corpos do bey (por prefixo: a de mais corpos ganha) e quantos corpos ficam sem par. */
export function combo(rel: string, tab: Map<string, ParDump[]>): { pecas: Record<string, string>; semPar: number; total: number } {
  const c = corpos(lerMalhaDoAcervo(join(RAIZ_ASSETS, rel))).filter((b) => b.nTri > 20);
  const cont = new Map<string, Map<string, number>>();
  let semPar = 0;
  for (const b of c) {
    const par = tab.get(assinaturaDump(b));
    if (!par) { semPar++; continue; }
    for (const p of new Set(par.map((x) => x.parte))) {
      const pre = p.slice(0, 2), m = cont.get(pre) ?? new Map<string, number>();
      m.set(p, (m.get(p) ?? 0) + 1 / par.length);
      cont.set(pre, m);
    }
  }
  const pecas: Record<string, string> = {};
  for (const [pre, m] of cont) pecas[pre] = [...m].sort((a, b) => b[1] - a[1])[0]![0];
  return { pecas, semPar, total: c.length };
}

if (process.argv[1]?.endsWith('confiavel.ts') && process.argv.includes('--combos')) {
  const tab = tabelaDump();
  const { arquivosDeMalha, tipoDe } = await import('./inventario.ts');
  console.log('| arquivo | roda de metal | roda clara | track | ponta | corpos sem par no dump |\n|---|---|---|---|---|---|');
  for (const p of arquivosDeMalha(RAIZ_ASSETS)) {
    const rel = p.slice(RAIZ_ASSETS.length + 1).split('\\').join('/');
    if (tipoDe(rel) !== 'bey montado' || /3mf$/.test(rel)) continue;
    const c = combo(rel, tab);
    console.log(`| ${rel.replace(/^.*\//, '')} | ${c.pecas.MW ?? '—'} | ${c.pecas.CW ?? '—'} | ${c.pecas.TR ?? '—'} | ${c.pecas.BO ?? '—'} | ${c.semPar} de ${c.total} |`);
  }
} else if (process.argv[1]?.endsWith('confiavel.ts')) {
  const arqs = process.argv.slice(2).length ? process.argv.slice(2) : ['Storm Pegasus.stl', 'zips/ikpoo/meteor-l-drago/Meteor L Drago.stl', 'Rock Leone.stl'];
  const tab = tabelaDump();
  console.log('| arquivo | triângulos | z (mm) | altura | raio máx | par no dump | dump: altura / raio | asset − dump: altura / raio | vértices iguais (0,01 mm) |\n|---|---|---|---|---|---|---|---|---|');
  for (const a of arqs) console.log(tabelaDoArquivo(a, tab).join('\n'));
}
