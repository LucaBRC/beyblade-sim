// claude---(modelos-glb)
// Os modelos .glb: scripts presentes. O glb instalado em public/modelos e a pilha de todos os beys (acervo) são da camada pesada: modelos-glb.pesado.test.ts.
import { describe, it, expect } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = fileURLToPath(new URL('../../', import.meta.url));

describe('scripts dos modelos', () => {
  it('os scripts, o npm script e o .gitignore existem', () => {
    for (const f of ['pipeline/blender/montar-bey.py', 'pipeline/blender/materiais.py', 'pipeline/blender/render-bey.py', 'pipeline/gerar-modelos.ts']) {
      expect(existsSync(join(RAIZ, f)), f).toBe(true);
    }
    const pkg = JSON.parse(readFileSync(join(RAIZ, 'package.json'), 'utf8')) as { scripts: Record<string, string> };
    expect(pkg.scripts['pipeline:modelos']).toMatch(/gerar-modelos\.ts/);
    expect(readFileSync(join(RAIZ, '.gitignore'), 'utf8')).toMatch(/^public\/modelos\/$/m);
  });
});
