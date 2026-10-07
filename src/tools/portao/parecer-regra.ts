// claude---(portao-parecer)
// A regra pura do parecer (o lado git e disco está em parecer.ts). Consertos do Crivo (critica-portao-parecer.md, rodada 1):
// - o que conta como "mexer em teste" vai além de tests/: as configs do vitest, o package.json (os scripts testar/portao), o próprio portão e o testar;
// - só vale a linha da tabela de rodadas (começa com '|') que cita o hash com borda (não é pedaço de outro hex) e tem OK como palavra, sem REPROVA:
//   a citação de base ("sobre `96390934`") e o parecer que reprova não aprovam nada.

/** Os caminhos (pathspec do git) que mudam o que os testes conferem ou como rodam. */
export const CAMINHOS_DE_TESTE: readonly string[] = [
  'tests/', ':(glob)vite*.config.ts', ':(glob)vitest*.config.*', 'package.json', 'src/tools/portao/', 'src/tools/fila/testar.ts',
];

/** O mesmo filtro, para o nome de arquivo que o `git diff-tree` devolve (relativo à raiz, com '/'). */
export function tocaTeste(arquivo: string): boolean {
  return arquivo.startsWith('tests/') || /^vite[^/]*\.config\.ts$/.test(arquivo) || /^vitest[^/]*\.config\.[^/]+$/.test(arquivo)
    || arquivo === 'package.json' || arquivo.startsWith('src/tools/portao/') || arquivo === 'src/tools/fila/testar.ts';
}

export const CURTO = 8;

/** As linhas que aprovam: da tabela (começam com '|'), com OK como palavra e sem REPROVA. */
export function linhasDeOk(textos: readonly string[]): string[] {
  return textos.flatMap((t) => t.split(/\r?\n/)).filter((l) => l.trimStart().startsWith('|') && /\bOK\b/.test(l) && !/REPROVA/i.test(l));
}

/** A linha cita o hash pelos 8 primeiros caracteres (ou mais), com borda antes: não vale como pedaço de outro hex. */
export function citaHash(linha: string, hash: string): boolean {
  return new RegExp(`(^|[^0-9a-f])${hash.slice(0, CURTO)}`, 'i').test(linha);
}

/** Os hashes (8 a 40 hex, com borda) que as linhas citam, em minúsculas e sem repetir. */
export function hashesCitados(linhas: readonly string[]): string[] {
  return [...new Set(linhas.flatMap((l) => [...l.matchAll(/(?<![0-9a-f])[0-9a-f]{8,40}(?![0-9a-f])/gi)].map((m) => m[0].toLowerCase())))];
}

export interface CommitDeTeste { readonly hash: string; readonly assunto: string }

/** Os commits que nenhuma linha de OK cita. */
export function semParecer(commits: readonly CommitDeTeste[], textos: readonly string[]): CommitDeTeste[] {
  const oks = linhasDeOk(textos);
  return commits.filter((c) => !oks.some((l) => citaHash(l, c.hash)));
}
