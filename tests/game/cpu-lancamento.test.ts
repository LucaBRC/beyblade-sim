// claude---(lancamento-forca) a força de lançamento da CPU: pelo estilo e pelo nível
import { describe, it, expect } from 'vitest';
import { forcaDaCpu } from '../../src/game/cpu-lancamento.ts';

const MIN = 0.6, MAX = 1;

describe('forcaDaCpu', () => {
  it('fica sempre na faixa, para todo estilo, nível e sorteio', () => {
    for (const e of ['ataque', 'defesa', 'stamina', 'equilibrio', 'outro']) for (let n = 0; n <= 3; n++) for (const s of [0, 0.25, 0.5, 0.75, 1]) {
      const f = forcaDaCpu(e, n, MIN, MAX, s);
      expect(f).toBeGreaterThanOrEqual(MIN); expect(f).toBeLessThanOrEqual(MAX);
    }
  });
  it('ataque puxa mais forte que stamina em todo nível e sorteio', () => {
    for (let n = 1; n <= 3; n++) for (const s of [0, 0.5, 1]) expect(forcaDaCpu('ataque', n, MIN, MAX, s)).toBeGreaterThan(
      forcaDaCpu('stamina', n, MIN, MAX, s)
    );
  });
  it('o difícil quase acerta o ponto do estilo; o fácil erra mais e puxa abaixo', () => {
    const meio = 0.5; // sorteio central = sem erro
    expect(forcaDaCpu('stamina', 3, MIN, MAX, meio)).toBeCloseTo(MIN + 0.35 * (MAX - MIN), 12);
    const largura = (n: number): number => forcaDaCpu('equilibrio', n, MIN, MAX, 1) - forcaDaCpu('equilibrio', n, MIN, MAX, 0);
    expect(largura(1)).toBeGreaterThan(largura(2)); expect(largura(2)).toBeGreaterThan(largura(3));
    expect(forcaDaCpu('equilibrio', 1, MIN, MAX, meio)).toBeLessThan(forcaDaCpu('equilibrio', 2, MIN, MAX, meio));
  });
  it('nível 0 (a CPU de sempre) escolhe como o 2', () => {
    expect(forcaDaCpu('defesa', 0, MIN, MAX, 0.3)).toBe(forcaDaCpu('defesa', 2, MIN, MAX, 0.3));
  });
});
