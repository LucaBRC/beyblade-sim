// claude---(fronteiras-docs)
// Testa o próprio verificador: as formas de dependência que antes passavam sem ser vistas.
import { describe, it, expect } from 'vitest';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { violacoes, excecoesSemUso, type Arquivo } from './fronteiras.ts';
import { EXCECOES } from './fronteiras-excecoes.ts';

const RAIZ = fileURLToPath(new URL('../../', import.meta.url));

const sim = (texto: string): Arquivo => ({ caminho: 'src/sim/x.ts', texto });

describe('o verificador enxerga as formas escondidas de dependência', () => {
  it('import() com literal é resolvido; com template ou variável exige exceção', () => {
    expect(violacoes([sim("await import('../content/carregar.ts');")])).toHaveLength(1);
    expect(violacoes([sim("await import(`../content/carregar.ts`);")])).toHaveLength(1);
    expect(violacoes([sim('await import(`../content/${nome}.ts`);')])[0]).toMatch(/não é literal/);
    expect(violacoes([sim('await import(caminho);')])[0]).toMatch(/não é literal/);
    expect(violacoes([sim("const m = require('three');")])[0]).toMatch(/pacote 'three'/);
    expect(violacoes([sim("await import('./y.ts');")])).toEqual([]);
  });

  it('new URL(..., import.meta.url) é resolvido; variável exige exceção', () => {
    expect(violacoes([sim("new URL('../tools/calibrar/worker.ts', import.meta.url);")])[0]).toMatch(/aponta com new URL src\/tools\/calibrar\/worker\.ts/);
    expect(violacoes([sim('new URL(arquivo, import.meta.url);')])[0]).toMatch(/não é literal/);
    expect(violacoes([sim("new URL('./y.ts', import.meta.url);")])).toEqual([]);
    expect(violacoes([sim("new URL('http://x', 'http://y');")])).toEqual([]); // não é caminho do repositório
  });

  it('import.meta.glob: pelo diretório fixo do padrão, uma ou várias strings', () => {
    expect(violacoes([sim("import.meta.glob('/data/**/*.ts', { eager: true });")])[0]).toMatch(/lê por import\.meta\.glob data\//);
    expect(violacoes([sim("import.meta.glob(['./y/*.ts', '../tools/*.ts']);")])).toHaveLength(1);
    expect(violacoes([sim('import.meta.glob(padrao);')])[0]).toMatch(/não é literal/);
    expect(violacoes([sim("import.meta.glob('./y/*.ts');")])).toEqual([]);
  });

  it('/// <reference> de caminho e de pacote', () => {
    expect(violacoes([sim('/// <reference path="../tools/x.d.ts" />')])[0]).toMatch(/referencia \(\/\/\/ <reference>\) src\/tools\/x\.d\.ts/);
    expect(violacoes([sim('/// <reference types="node" />')])[0]).toMatch(/pacote 'node'/);
    expect(violacoes([sim('/// <reference path="./y.d.ts" />')])).toEqual([]);
  });

  it('import type inline, import x = require e as formas em comentário ou string não enganam', () => {
    expect(violacoes([sim("type T = import('../content/carregar.ts').Dados;")])).toHaveLength(1);
    expect(
      violacoes([sim("// import('../content/a.ts') e new URL('../content/b.ts', import.meta.url)\nconst s = \"import('../content/c.ts')\";")])
    ).toEqual([]);
  });

  it('a exceção liberta só o par arquivo + forma + alvo, e a que sobra é acusada', () => {
    const ex = [{ arquivo: 'src/sim/x.ts', forma: 'import-dinamico' as const, alvo: null, motivo: 't' }];
    const a = sim('await import(`./${n}.ts`);');
    expect(violacoes([a], ex)).toEqual([]);
    expect(violacoes([{ ...a, caminho: 'src/sim/outro.ts' }], ex)).toHaveLength(1);
    expect(violacoes([sim('new URL(v, import.meta.url);')], ex)).toHaveLength(1);
    expect(excecoesSemUso([sim('const a = 1;')], ex)).toEqual(['src/sim/x.ts (import-dinamico, não literal)']);
  });

  it('toda exceção da lista tem motivo e ainda existe no código', () => {
    const arquivos: Arquivo[] = [];
    for (const pasta of ['src', 'pipeline', 'data']) {
      const abs = join(RAIZ, pasta);
      if (!existsSync(abs)) continue;
      for (const rel of readdirSync(abs, { recursive: true, encoding: 'utf8' })) {
        if (rel.endsWith('.ts')) arquivos.push({ caminho: `${pasta}/${rel.split('\\').join('/')}`, texto: readFileSync(join(abs, rel), 'utf8') });
      }
    }
    expect(EXCECOES.filter((e) => e.motivo.length < 20)).toEqual([]);
    expect(excecoesSemUso(arquivos)).toEqual([]);
  });
});
