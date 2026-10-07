// claude---(testes-camadas)
// O fecho de imports dos testes pesados: tudo o que um *.pesado.test.ts importa, direta ou indiretamente. O gatilho (gatilho.ts) roda a camada pesada
// se o diff toca qualquer arquivo dele, então a lista de "o que os pesados usam" não depende de ninguém lembrar de atualizá-la.
// Sem o parser do TypeScript (fronteiras: src/tools só importa src/ e node:): cada texto entre aspas que começa com ./ ou ../ e aponta para um arquivo de
// código ou de dados que existe conta como dependência. Pode sobrar (um caminho num comentário): sobra só faz a camada pesada rodar de mais, nunca de menos.
// tests/tools/portao-fecho.test.ts confere este extrator contra o AST do TypeScript (o de tests/arquitetura)
// e exige que cada arquivo do fecho dispare o gatilho.
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import type { Fecho } from './gatilho.ts';

const SUFIXOS = ['', '.ts', '.mjs', '.cjs', '.js', '.json', '/index.ts', '/index.js'];
const CODIGO = /\.(ts|mjs|cjs|js)$/;
const DADO = /\.(ts|mjs|cjs|js|json)$/;
const LITERAL_RELATIVO = /(['"`])(\.{1,2}\/[^'"`\n$]*?)\1/g;

/** Os testes pesados: os mesmos que o vite.pesados.config.ts roda (tests/**\/*.pesado.test.ts). */
export function testesPesados(raiz: string): string[] {
  const achar = (dir: string): string[] => readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = join(dir, e.name);
    if (e.isDirectory()) return e.name === 'node_modules' ? [] : achar(p);
    return e.name.endsWith('.pesado.test.ts') ? [p] : [];
  });
  const pasta = join(raiz, 'tests');
  return existsSync(pasta) ? achar(pasta).sort() : [];
}

/** Os arquivos (de código ou de dados) para onde o texto aponta por caminho relativo literal. */
export function destinosRelativos(texto: string, de: string): string[] {
  const out = new Set<string>();
  for (const m of texto.matchAll(LITERAL_RELATIVO)) {
    const base = resolve(dirname(de), m[2]!);
    for (const s of SUFIXOS) {
      const c = base + s;
      if (DADO.test(c) && existsSync(c) && statSync(c).isFile()) { out.add(c); break; }
    }
  }
  return [...out];
}

/** arquivo (caminho relativo à raiz, com /) → o teste pesado pelo qual o fecho o alcançou. Os próprios pesados entram, ligados a si mesmos. */
export function fechoDosPesados(raiz: string): Fecho {
  const rel = (p: string): string => relative(raiz, p).replace(/\\/g, '/');
  const fecho = new Map<string, string>();
  for (const pesado of testesPesados(raiz)) {
    const via = rel(pesado), pilha = [pesado];
    while (pilha.length) {
      const f = pilha.pop()!, nome = rel(f);
      if (fecho.has(nome)) continue;
      fecho.set(nome, via);
      if (CODIGO.test(f)) pilha.push(...destinosRelativos(readFileSync(f, 'utf8'), f));
    }
  }
  return fecho;
}
