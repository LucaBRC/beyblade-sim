// claude---(trig)
// O gancho do trig-args troca cada chamada pela sonda, na mesma linha, e não toca nas definições do trig-poli.
import { describe, it, expect } from 'vitest';
import { reescrever } from '../../src/tools/diag/trig-args-gancho.ts';

describe('gancho do trig-args', () => {
  it('troca Math.* e *Poli pela sonda com arquivo:linha, sem mudar o número de linhas', () => {
    const fonte =
      'const a = 1;\nconst s = Math.sin(x / 2), c = Math.cos(x);\nconst t = Math.atan2(b.z, b.x) + Math.hypot(1, 2, 3);\nconst p = cosPoli(y) * Math.PI;';
    const saida = reescrever(fonte, 'src/core/q.ts');
    expect(saida.split('\n')).toHaveLength(4);
    expect(saida).toContain('globalThis.__trigSonda.sin("src/core/q.ts:2", x / 2)');
    expect(saida).toContain('globalThis.__trigSonda.cos("src/core/q.ts:2", x)');
    expect(saida).toContain('globalThis.__trigSonda.atan2("src/core/q.ts:3", b.z, b.x)');
    expect(saida).toContain('globalThis.__trigSonda.hypot("src/core/q.ts:3", 1, 2, 3)');
    expect(saida).toContain('globalThis.__trigSonda.cosPoli("src/core/q.ts:4", y) * Math.PI');
  });

  it('não troca a definição de uma função nem Math.sqrt', () => {
    const fonte = 'export function cosPoli(x: number): number { return Math.sqrt(x); }';
    expect(reescrever(fonte, 'src/sim/x.ts')).toBe(fonte);
  });
});
