// claude---(assets-medida)
// Inventário dos modelos de fã em acervo/assets-usuario: triângulos, corpos, caixa, e corpos idênticos repetidos entre arquivos.
//   node pipeline/quina/inventario.ts [--saida <arquivo.md>]   (sem --saida, imprime). Só leitura.
import { readdirSync, statSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { ACERVO } from '../fontes.ts';
import { corpos } from './componentes.ts';
import type { Corpo } from './componentes.ts';
import { lerMalhaDoAcervo, modelos3mf } from './lerarq.ts';
import { readFileSync } from 'node:fs';

export const RAIZ_ASSETS = join(ACERVO, 'assets-usuario');
const f1 = (x: number) => x.toFixed(1);

export function arquivosDeMalha(dir: string): string[] {
  return readdirSync(dir).sort().flatMap((n) => {
    const p = join(dir, n);
    return statSync(p).isDirectory() ? arquivosDeMalha(p) : /\.(stl|3mf)$/i.test(n) ? [p] : [];
  });
}

/** Assinatura de um corpo: triângulos + dimensões ordenadas (0,05 mm). Corpos iguais entre arquivos têm a mesma. */
export const assinatura = (b: Corpo): string => `${b.nTri}|${
  [0, 1, 2].map((k) => (Math.round((b.max[k]! - b.min[k]!) / 0.05) * 0.05).toFixed(2)).sort().join('x')
}`;

export const tipoDe = (rel: string): string =>
  /stadium|wall|quarter|clip|^ws\.|\\ws\.|\/ws\./i.test(
    rel
  ) ? 'estádio' : /parts|lyre-1\.stl|duo uranus parts/i.test(rel) ? 'partes (deitadas na mesa)' : 'bey montado';

export const autorDe = (rel: string): string => (/^zips[\\/]/.test(rel) ? rel.split(/[\\/]/)[1]! : 'solto (sem pasta/autor)');

export function inventario(): string {
  const linhas: string[] = [];
  const grupos = new Map<string, Set<string>>();
  const porArquivo = new Map<string, Corpo[]>();
  for (const p of arquivosDeMalha(RAIZ_ASSETS)) {
    const rel = relative(RAIZ_ASSETS, p);
    const tri = lerMalhaDoAcervo(p);
    const c = corpos(tri);
    porArquivo.set(rel, c);
    const mn = [0, 1, 2].map((k) => Math.min(...c.map((b) => b.min[k]!))), mx = [0, 1, 2].map((k) => Math.max(...c.map((b) => b.max[k]!)));
    const dim = [0, 1, 2].map((k) => mx[k]! - mn[k]!);
    const ax = dim.indexOf(Math.min(...dim));
    const unidade = /\.3mf$/i.test(p) ? /unit="(\w+)"/.exec(modelos3mf(readFileSync(p))[0]?.xml.slice(0, 600) ?? '')?.[1] ?? '?' : 'mm (supostas)';
    for (const b of c) if (b.nTri > 20) (grupos.get(assinatura(b)) ?? grupos.set(assinatura(b), new Set()).get(assinatura(b))!).add(rel);
    linhas.push(
      `| ${
        rel.replace(/\\/g, '/')
      } | ${autorDe(rel)} | ${tipoDe(rel)} | ${tri.length / 9} | ${c.length} | ${dim.map(f1).join(' × ')} | ${'xyz'[ax]} | ${unidade} |`
    );
  }
  const rep = [...grupos].filter(([, s]) => s.size >= 2).sort((a, b) => b[1].size - a[1].size);
  const comuns = new Set(rep.filter(([, s]) => s.size >= 3).map(([k]) => k));
  const ger = rep.slice(0, 25).map(
    ([k, s]) => `| ${k.replace('|', ' tri, ')} | ${s.size} | ${[...s].slice(0, 4).map((x) => x.replace(/^.*[\\/]/, '')).join('; ')}${s.size > 4 ? '; …' : ''} |`
  );
  const mont = [...porArquivo].filter(([r]) => tipoDe(r) === 'bey montado').map(
    ([r, c]) => `| ${r.replace(/^.*[\\/]/, '')} | ${c.filter((b) => b.nTri > 20).length} | ${
      c.filter((b) => b.nTri > 20 && comuns.has(assinatura(b))).length
    } |`
  );
  return [
    '| arquivo | autor (pasta) | tipo | triângulos | corpos desconexos | caixa (mm) | eixo (menor lado) | unidade |', '|---|---|---|---|---|---|---|---|',
    ...linhas,
    '', '## Corpos idênticos entre arquivos (≥ 2 arquivos; corpos com > 20 triângulos)', '| corpo (triângulos, dimensões) | arquivos | exemplos |',
    '|---|---|---|', ...ger,
    '', '## Corpos genéricos (em ≥ 3 arquivos) por bey montado', '| arquivo | corpos > 20 tri | dos quais genéricos |', '|---|---|---|', ...mont,
  ].join('\n');
}

if (process.argv[1]?.endsWith('inventario.ts')) {
  const i = process.argv.indexOf('--saida');
  const md = inventario();
  if (i >= 0) writeFileSync(process.argv[i + 1]!, md); else console.log(md);
}
