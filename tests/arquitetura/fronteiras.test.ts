// claude---(fronteiras)
// Trava as fronteiras entre os blocos: quem pode importar quem, e o tamanho máximo de arquivo.
// Se falhar, o erro diz o arquivo, o import e a regra. Conserte o código, não a tabela;
// a tabela só muda quando a arquitetura muda de propósito.
import { describe, it, expect } from 'vitest';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { violacoes, regraDe, importsDe, type Arquivo } from './fronteiras.ts';

const RAIZ = fileURLToPath(new URL('../../', import.meta.url));

function arquivosDoRepositorio(): Arquivo[] {
  const out: Arquivo[] = [];
  for (const pasta of ['src', 'pipeline', 'data']) {
    const abs = join(RAIZ, pasta);
    if (!existsSync(abs)) continue;
    for (const rel of readdirSync(abs, { recursive: true, encoding: 'utf8' })) {
      if (!rel.endsWith('.ts')) continue;
      const caminho = `${pasta}/${rel.split('\\').join('/')}`;
      out.push({ caminho, texto: readFileSync(join(abs, rel), 'utf8') });
    }
  }
  return out;
}

describe('fronteiras entre os blocos', () => {
  it('o código do repositório respeita a tabela', () => {
    expect(violacoes(arquivosDoRepositorio())).toEqual([]);
  });

  it('a regra mais específica ganha', () => {
    expect(regraDe('src/tools/visao/cena.ts')?.bloco).toBe('visao');
    expect(regraDe('src/tools/bancada/solo.ts')?.bloco).toBe('tools');
    expect(regraDe('src/novo/x.ts')).toBeUndefined();
  });

  it('acha imports de verdade e ignora os que estão dentro de strings', () => {
    const texto = "import { a } from './a.ts';\nexport * from '../b.ts';\nconst s = `import x from './nao.ts'`;\nawait import('./c.ts');";
    expect(importsDe(texto)).toEqual(['./a.ts', '../b.ts', './c.ts']);
  });

  it('acusa as violações típicas', () => {
    const erros = violacoes([
      { caminho: 'src/sim/x.ts', texto: "import { y } from '../content/carregar.ts';" },
      { caminho: 'src/sim/z.ts', texto: "import * as THREE from 'three';" },
      { caminho: 'src/core/w.ts', texto: "import { readFileSync } from 'node:fs';" },
      { caminho: 'src/tools/visao/v.ts', texto: "import { readFileSync } from 'node:fs';" },
      { caminho: 'src/content/c.ts', texto: "import { passo } from '../sim/mundo.ts';" },
      { caminho: 'data/beys/b.ts', texto: "import { compilarBey } from '../../src/content/compilar-bey.ts';" },
      { caminho: 'src/novo/n.ts', texto: '' },
      { caminho: 'src/sim/grande.ts', texto: 'x\n'.repeat(250) },
    ]);
    expect(erros).toHaveLength(8);
    expect(erros[0]).toMatch(/^src\/sim\/x\.ts importa src\/content\/carregar\.ts: sim só pode importar/);
  });

  it('aceita o que é permitido', () => {
    expect(violacoes([
      { caminho: 'src/content/c.ts', texto: "import type { BeySpec } from '../sim/bey-spec.ts';\nimport { z } from 'zod';" },
      { caminho: 'pipeline/p.ts', texto: "import type { Geometria } from '../src/content/formatos-gerados.ts';\nimport { join } from 'node:path';" },
      { caminho: 'src/tools/visao/v.ts', texto: "import { OrbitControls } from 'three/addons/controls/OrbitControls.js';" },
      { caminho: 'data/geometria/a.gerado.ts', texto: "import type { Geometria } from '../../src/content/formatos-gerados.ts';\n" + 'x\n'.repeat(300) },
    ])).toEqual([]);
  });
});
