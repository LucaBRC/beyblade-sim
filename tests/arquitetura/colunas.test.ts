// claude---(a1-colunas)
// Trava o limite de 160 colunas por linha nos .ts/.cjs/.mjs escritos à mão (regra e isenção: ver colunas.ts e o LEIA-ME de tests/).
import { describe, it, expect } from 'vitest';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { MAX_COLUNAS, linhasLongas, violacoesDeColunas, type Arquivo } from './colunas.ts';

const RAIZ = fileURLToPath(new URL('../../', import.meta.url));
const PASTAS = ['src', 'tests', 'data', 'pipeline', 'electron'];

/** Arquivos que o limite não cobre, com o motivo. Sobra aqui (arquivo que já cabe) falha o teste. */
const TRAVADO = 'travado por hash em tests/fidelidade/trava.json (src/tools/node/travar-fidelidade.ts): quebrar a linha muda o hash; só se regrava a trava num commit próprio, com o OK do dono';
const EXCECOES: Array<{ arquivo: string; motivo: string }> = [
  { arquivo: 'tests/fidelidade/apoio.ts', motivo: TRAVADO },
  { arquivo: 'tests/fidelidade/duelo.fid.ts', motivo: TRAVADO },
  { arquivo: 'tests/fidelidade/slice-solo.fid.ts', motivo: TRAVADO },
  { arquivo: 'tests/fidelidade/solo.fid.ts', motivo: TRAVADO },
  { arquivo: 'src/tools/bancada/lancamentos.ts', motivo: TRAVADO },
  { arquivo: 'src/tools/bancada/duelo.ts', motivo: TRAVADO },
  { arquivo: 'src/game/placar.ts', motivo: TRAVADO },
];

function arquivosDoRepositorio(): Arquivo[] {
  const out: Arquivo[] = [];
  for (const pasta of PASTAS) {
    const abs = join(RAIZ, pasta);
    if (!existsSync(abs)) continue;
    for (const rel of readdirSync(abs, { recursive: true, encoding: 'utf8' })) {
      if (!/\.(ts|cjs|mjs)$/.test(rel) || rel.includes('node_modules')) continue;
      const caminho = `${pasta}/${rel.split('\\').join('/')}`;
      if (caminho.endsWith('.gerado.ts') || EXCECOES.some((e) => e.arquivo === caminho)) continue;
      out.push({ caminho, texto: readFileSync(join(abs, rel), 'utf8') });
    }
  }
  return out;
}

const longa = (n: number): string => 'x'.repeat(n);

describe('limite de colunas por linha', () => {
  it(`nenhum arquivo escrito à mão tem linha acima de ${MAX_COLUNAS} colunas`, () => {
    const erros = violacoesDeColunas(arquivosDoRepositorio());
    expect({ total: erros.length, primeiros: erros.slice(0, 15) }).toEqual({ total: 0, primeiros: [] });
  });

  it('toda exceção listada tem motivo e ainda é necessária', () => {
    for (const e of EXCECOES) {
      expect(e.motivo.length, e.arquivo).toBeGreaterThan(10);
      const texto = readFileSync(join(RAIZ, e.arquivo), 'utf8');
      expect(linhasLongas(e.arquivo, texto).length, `${e.arquivo} já cabe: tire da lista`).toBeGreaterThan(0);
    }
  });

  it('acusa a linha longa de código e de comentário', () => {
    expect(linhasLongas('a.ts', `const a = 1;\nconst b = [${longa(170)}];\n`)).toEqual([{ linha: 2, colunas: 183 }]);
    expect(linhasLongas('a.ts', `// ${longa(40)} ${longa(40)} ${longa(40)} ${longa(40)}\n`)).toHaveLength(1);
  });

  it('a linha de 160 colunas passa e a de 161 não', () => {
    expect(linhasLongas('a.ts', `${longa(160)}\n`)).toEqual([]);
    expect(linhasLongas('a.ts', `${longa(161)}\n`)).toHaveLength(1);
  });

  it('um literal indivisível (uma URL ou uma string que sozinha já passa do limite) isenta a linha', () => {
    const url = `https://exemplo.org/${longa(200)}`;
    expect(linhasLongas('a.ts', `  fonte('fandom', '${url}'),\n`)).toEqual([]);
    expect(linhasLongas('a.ts', `// veja ${url}\n`)).toEqual([]);
    expect(linhasLongas('a.mjs', `const texto = '${longa(220)}';\n`)).toEqual([]);
  });

  it('um pedaço de template multilinha indivisível isenta a linha de continuação', () => {
    expect(linhasLongas('a.ts', `const t = \`abc\n${longa(200)}\nfim\`;\n`)).toEqual([]);
  });

  it('dois literais que cabem separados NÃO isentam: a linha tem de ser quebrada (a burla do data/)', () => {
    const duas = `  fonte('design', '${longa(100)}', '${longa(100)}'),\n`;
    expect(linhasLongas('a.ts', duas)).toHaveLength(1);
  });

  it('um literal indivisível não isenta o resto da linha que também passa do limite', () => {
    const url = `https://exemplo.org/${longa(200)}`;
    expect(linhasLongas('a.ts', `  fonte(${longa(170)}, '${url}'),\n`)).toHaveLength(1);
  });

  it('ignora o BOM e o CRLF e não conta o retorno de carro', () => {
    expect(linhasLongas('a.ts', `\uFEFF${longa(160)}\r\nok\r\n`)).toEqual([]);
  });

  it('o .gerado.ts fica de fora', () => {
    expect(violacoesDeColunas([{ caminho: 'data/x.gerado.ts', texto: longa(900) }])).toEqual([]);
    expect(violacoesDeColunas([{ caminho: 'data/x.ts', texto: longa(900) }])).toHaveLength(1);
  });
});
