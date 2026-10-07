// claude---(testes-camadas) Contrato dos assets dos testes pesados: o que lê o acervo ou public/modelos PULA quando o recurso falta (worktree, nuvem).
// Com PORTAO_EXIGE_ASSETS=1 (o portão, quando roda os pesados, e o app:pacote) a falta de um recurso EXIGIDO vira FALHA, com a lista do que falta.
// Exigido = o que o app:pacote exige (electron/politica.cjs: um glb por bey e por modo com malha, e o manifesto de sons)
// mais tudo o que fica fora de public/ (o acervo).
// O resto de public/ (os glb de peça, que a Oficina troca pelo glb do bey nativo) continua pulando, com o motivo impresso.
import { existsSync } from 'node:fs';
import { createRequire } from 'node:module';
import { isAbsolute, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, it } from 'vitest';
import { idsDosBeys } from '../../src/tools/portao/diff.ts';
import { glbsDeModo } from '../../pipeline/modelos-modos-tabela.ts'; // claude---(modos-malhas)

const RAIZ = fileURLToPath(new URL('../../', import.meta.url));
const { recursosObrigatorios } = createRequire(import.meta.url)('../../electron/politica.cjs') as {
  recursosObrigatorios: (ids: readonly string[]) => string[];
};

export const EXIGE_ASSETS = process.env.PORTAO_EXIGE_ASSETS === '1';

export interface Faltas { readonly exigidas: readonly string[]; readonly opcionais: readonly string[] }
export type Destino = 'roda' | 'pula' | 'falha';

/** Puro: o que fazer com um teste que precisa de recursos, dado o que falta e se o portão exige. */
export const destinoDoAsset = (f: Faltas, exige: boolean): Destino =>
  f.exigidas.length + f.opcionais.length === 0 ? 'roda' : exige && f.exigidas.length > 0 ? 'falha' : 'pula';

/** claude---(modos-malhas) os ids dos glb que o pacote exige: cada bey de data/beys e cada glb de modo deles (`<bey>--<modo>`, pela tabela do pipeline,
 *  que tests/pipeline/modelos-modos.test.ts amarra ao TEM_MALHA que o electron/recursos.mjs usa) */
export const idsDosGlbs = (raiz = RAIZ): string[] => { const beys = idsDosBeys(raiz); return [...beys, ...glbsDeModo(beys)]; };

/** Os recursos de public/ (relativos a ela) que o pacote exige, para os beys de data/beys e os modos deles: a lista do electron/politica.cjs, sem cópia. */
export const obrigatoriosDoPacote = (raiz = RAIZ): ReadonlySet<string> => new Set(recursosObrigatorios(idsDosGlbs(raiz)));

/** Os caminhos que não existem, separados em exigidos e opcionais (`obrigatorios`: o que o pacote exige dentro de public/ da `raiz`). */
export function ausentesEm(raiz: string, obrigatorios: ReadonlySet<string>, ...caminhos: string[]): Faltas {
  const exigidas: string[] = [], opcionais: string[] = [];
  for (const c of caminhos.filter((x) => !existsSync(x))) {
    const rel = relative(resolve(raiz, 'public'), resolve(c));
    const dentro = !rel.startsWith('..') && !isAbsolute(rel);
    (dentro && !obrigatorios.has(rel.split(sep).join('/')) ? opcionais : exigidas).push(c);
  }
  return { exigidas, opcionais };
}

/** claude---(pacote-no-portao) O que o pacote exige e falta em `<raiz>/public` (um glb por bey de `<raiz>/data/beys` e o manifesto de sons), como `Faltas`. */
export function faltasDoPacote(raiz = RAIZ): Faltas {
  const obrigatorios = obrigatoriosDoPacote(raiz);
  return ausentesEm(raiz, obrigatorios, ...[...obrigatorios].map((rel) => join(raiz, 'public', rel)));
}

let memo: ReadonlySet<string> | undefined;
export const ausentes = (...caminhos: string[]): Faltas => ausentesEm(RAIZ, (memo ??= obrigatoriosDoPacote()), ...caminhos);

export const mensagemFaltam = (exigidas: readonly string[]): string =>
  `PORTAO_EXIGE_ASSETS=1: faltam ${exigidas.length} recurso(s):\n  - ${exigidas.join('\n  - ')}`;

/** Para o teste que, sem o recurso, só retornaria (passa sem conferir): com a variável e um recurso exigido que falta, falha. */
export function exigir(f: Faltas, exige = EXIGE_ASSETS): void {
  if (destinoDoAsset(f, exige) === 'falha') throw new Error(mensagemFaltam(f.exigidas));
}

function avisarOpcionais(nome: string, f: Faltas, exige: boolean): void {
  if (!exige || f.opcionais.length === 0) return;
  console.warn(`[exige-assets] pulo "${nome}": fora do que o pacote exige (a Oficina tem fallback): ${f.opcionais.join(', ')}`);
}

/** `describe.skipIf(falta algo)`; com a variável e um recurso exigido que falta, um teste só, que falha dizendo o que falta. */
export function describeAssets(nome: string, f: Faltas, fn: () => void, exige = EXIGE_ASSETS): void {
  const d = destinoDoAsset(f, exige);
  if (d === 'roda') describe(nome, fn);
  else if (d === 'pula') { avisarOpcionais(nome, f, exige); describe.skip(nome, fn); }
  else describe(nome, () => { it('os recursos exigidos existem', () => exigir(f, true)); });
}

/** `it.skipIf(falta algo)`; com a variável e um recurso exigido que falta, o teste falha dizendo o que falta. */
export function itAssets(nome: string, f: Faltas, fn: () => void | Promise<void>, timeout?: number, exige = EXIGE_ASSETS): void {
  const d = destinoDoAsset(f, exige);
  if (d === 'roda') it(nome, fn, timeout);
  else if (d === 'pula') { avisarOpcionais(nome, f, exige); it.skip(nome, fn); }
  else it(nome, () => exigir(f, true));
}
