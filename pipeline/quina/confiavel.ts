// claude---(assets-medida)
// Quanto dá para confiar num modelo de fã? Cada corpo do bey montado é procurado entre os componentes do dump 3DS (mesmo nº de
// triângulos e mesmas dimensões a 0,1 mm); onde casa, compara os vértices em (y, r). Sem a assinatura, segunda passada pela
// geometria (claude---(confiavel-geometria)): altura e raio a ±0,5 mm e ≥ 90% dos vértices a 0,05 mm. Sem par = peça do autor.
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
export const assinaturaDump = (b: Corpo): string => `${b.nTri}|${
  [0, 1, 2].map((k) => (Math.round((b.max[k]! - b.min[k]!) / 0.1) / 10).toFixed(1)).sort().join('x')
}`;

export interface ParDump { readonly parte: string; readonly corpo: Corpo }

/** Componentes (> 20 triângulos) de todas as peças do dump, por assinatura. */
export function tabelaDump(): Map<string, ParDump[]> {
  const pecas: { parte: string; corpos: Corpo[] }[] = []; // claude---(confiavel-geometria)
  for (const parte of readdirSync(DUMP)) {
    try { pecas.push({ parte, corpos: corpos(juntar(lerObj(readFileSync(join(DUMP, parte, `${parte}.obj`), 'utf8')))) }); } catch { continue; }
  }
  return indexar(pecas);
}

/** Altura e raio máximo (em torno do eixo na origem) de um corpo, mm. `eixoY`: 1 (dump) ou 2 (STL do asset). */
export function altRaio(c: Pick<Corpo, 'triangulos'>, eixoY: number): { h: number; r: number } {
  let h = -Infinity, r = -Infinity; // claude---(confiavel-geometria) laço: Math.max(...) estourava a pilha
  for (const q of paresYR(c.triangulos, eixoY)) { if (q[0] > h) h = q[0]; if (q[1] > r) r = q[1]; }
  return { h, r };
}

// claude---(confiavel-geometria)
/** Componentes (> `minTri` triângulos) de peças já lidas, por assinatura (puro: os testes usam sem disco). */
export function indexar(pecas: readonly { parte: string; corpos: readonly Corpo[] }[], minTri = 20): Map<string, ParDump[]> {
  const tab = new Map<string, ParDump[]>();
  for (const { parte, corpos: cs } of pecas) {
    for (const corpo of cs) {
      if (corpo.nTri <= minTri) continue;
      const k = assinaturaDump(corpo);
      const l = tab.get(k);
      if (l) l.push({ parte, corpo }); else tab.set(k, [{ parte, corpo }]);
    }
  }
  return tab;
}

/** Assinaturas em 3 peças distintas ou mais (o anel de 22 triângulos em 9 rodas): casam com tudo, não votam. */
export function genericas(tab: Map<string, ParDump[]>): Set<string> {
  const g = new Set<string>();
  for (const [k, l] of tab) if (new Set(l.map((p) => p.parte)).size >= 3) g.add(k);
  return g;
}

export interface ItemDump extends ParDump { readonly h: number; readonly r: number }

/** Segunda passada: sem a assinatura, o componente do dump de mesma altura e raio (±0,5 mm) com ≥ 90% dos vértices a 0,05 mm. */
export function parGeometrico(b: Corpo, eixoYb: number, dump: readonly ItemDump[], eixoYdump = 1): ParDump | null {
  const a = altRaio(b, eixoYb);
  let melhor: ParDump | null = null, fracao = 0.9;
  for (const d of dump) {
    if (Math.abs(d.h - a.h) >= 0.5 || Math.abs(d.r - a.r) >= 0.5) continue;
    const id = compararYR(b.triangulos, d.corpo.triangulos, 0.05, 1, eixoYb, eixoYdump);
    if (id.fracao >= fracao) { fracao = id.fracao; melhor = d; }
  }
  return melhor;
}

/** Tabela por assinatura, as genéricas e os itens específicos do dump (com altura e raio) da segunda passada. */
export interface Contexto { readonly tab: Map<string, ParDump[]>; readonly gen: Set<string>; readonly dump: ItemDump[] }
export function contexto(tab = tabelaDump()): Contexto {
  const gen = genericas(tab);
  const dump = [...tab].filter(([k]) => !gen.has(k)).flatMap(([, l]) => l).map((p) => ({ ...p, ...altRaio(p.corpo, 1) }));
  return { tab, gen, dump };
}

const f = (x: number, d = 2) => x.toFixed(d);

export function tabelaDoArquivo(rel: string, cx: Contexto): string[] {
  const c = corpos(lerMalhaDoAcervo(join(RAIZ_ASSETS, rel))).filter((b) => b.nTri > 20).sort((a, b) => a.min[2] - b.min[2]);
  return c.filter((b) => b.nTri >= 60).map((b) => {
    const a = altRaio(b, 2), sig = assinaturaDump(b);
    const ini = `| ${rel.replace(/^.*\//, '')} | ${b.nTri} | z ${f(b.min[2], 1)}…${f(b.max[2], 1)} | ${f(a.h)} | ${f(a.r)} |`;
    if (cx.gen.has(sig)) return `${ini} genérico (assinatura em ≥ 3 peças) | — | — | — |`; // claude---(confiavel-geometria)
    let cand = cx.tab.get(sig) ?? [];
    const geom = cand.length ? null : parGeometrico(b, 2, cx.dump);
    if (geom) cand = [geom];
    if (!cand.length) return `${ini} sem par no dump | — | — | — |`;
    // vários componentes do dump podem ter a mesma assinatura (TR_130 e TR_135, FO_*): vale o de maior fração de vértices iguais
    const melhor = cand.map(
      (par) => ({ par, id: compararYR(b.triangulos, par.corpo.triangulos, 0.01, 1, 2, 1) })
    ).sort((x, y) => y.id.fracao - x.id.fracao)[0]!;
    const d = altRaio(melhor.par.corpo, 1);
    const alias = cand.length > 1 ? ` (+${cand.length - 1} iguais)` : geom ? ' (geom.)' : '';
    return `${ini} ${melhor.par.parte}${alias} | ${f(d.h)} / ${f(d.r)} | ${f(a.h - d.h, 3)} / ${f(a.r - d.r, 3)} | ${
      (100 * melhor.id.fracao).toFixed(0)
    } % (pior ${f(melhor.id.max, 3)}) |`;
  });
}

export interface Combo { pecas: Record<string, string>; semPar: number; genericos: number; geom: number; total: number }

/** Peças do dump que casam com os corpos do bey (por prefixo: a de mais corpos ganha) e quantos corpos ficam sem par.
 *  Corpo de assinatura genérica não vota (`genericos`); o que só casa pela geometria vota inteiro e conta em `geom`. */
export function combo(rel: string, cx: Contexto): Combo {
  const c = corpos(lerMalhaDoAcervo(join(RAIZ_ASSETS, rel))).filter((b) => b.nTri > 20); // claude---(confiavel-geometria)
  const cont = new Map<string, Map<string, number>>(), porAssinatura = new Set<string>();
  let semPar = 0, genericos = 0, geom = 0;
  for (const b of c) {
    const sig = assinaturaDump(b);
    if (cx.gen.has(sig)) { genericos++; continue; }
    let par = cx.tab.get(sig);
    if (par) for (const x of par) porAssinatura.add(x.parte);
    else {
      const g = parGeometrico(b, 2, cx.dump);
      if (!g) { semPar++; continue; }
      par = [g]; geom++;
    }
    for (const p of new Set(par.map((x) => x.parte))) {
      const pre = p.slice(0, 2), m = cont.get(pre) ?? new Map<string, number>();
      m.set(p, (m.get(p) ?? 0) + 1 / par.length);
      cont.set(pre, m);
    }
  }
  const pecas: Record<string, string> = {};
  for (const [pre, m] of cont) { const p = [...m].sort((a, b) => b[1] - a[1])[0]![0]; pecas[pre] = porAssinatura.has(p) ? p : `${p} (geom.)`; }
  return { pecas, semPar, genericos, geom, total: c.length };
}

if (process.argv[1]?.endsWith('confiavel.ts') && process.argv.includes('--combos')) {
  const cx = contexto();
  const { arquivosDeMalha, tipoDe } = await import('./inventario.ts');
  console.log(
    '| arquivo | roda de metal | roda clara | track | ponta | corpos sem par no dump | genéricos | só pela geometria |\n|---|---|---|---|---|---|---|---|'
  );
  const soma = { semPar: 0, genericos: 0, geom: 0, total: 0 };
  for (const p of arquivosDeMalha(RAIZ_ASSETS)) {
    const rel = p.slice(RAIZ_ASSETS.length + 1).split('\\').join('/');
    if (tipoDe(rel) !== 'bey montado' || /3mf$/.test(rel)) continue;
    const c = combo(rel, cx);
    for (const k of Object.keys(soma) as (keyof typeof soma)[]) soma[k] += c[k];
    console.log(
      `| ${
        rel.replace(/^.*\//, '')
      } | ${c.pecas.MW ?? '—'} | ${c.pecas.CW ?? '—'} | ${c.pecas.TR ?? '—'} | ${c.pecas.BO ?? '—'} | ${c.semPar} de ${c.total} | ${c.genericos} | ${c.geom} |`
    );
  }
  console.log(
    `\nTotais: ${soma.total} corpos; sem par pela assinatura ${
      soma.semPar + soma.geom
    }; sem par depois da segunda passada ${soma.semPar} (${soma.geom} casaram pela geometria); genéricos (não votam) ${soma.genericos}.`
  );
} else if (process.argv[1]?.endsWith('confiavel.ts')) {
  const arqs = process.argv.slice(2).length ? process.argv.slice(2) : ['Storm Pegasus.stl', 'zips/ikpoo/meteor-l-drago/Meteor L Drago.stl', 'Rock Leone.stl'];
  const cx = contexto();
  console.log('| arquivo | triângulos | z (mm) | altura | raio máx | par no dump | dump: altura / raio | asset − dump: altura / raio | vértices iguais (0,01 mm) |\n|---|---|---|---|---|---|---|---|---|');
  for (const a of arqs) console.log(tabelaDoArquivo(a, cx).join('\n'));
}
