// claude---(testes-sim)
import { describe, it, expect } from 'vitest';
import { criarChaoPlano, criarChaoInclinado } from '../../src/sim/chao.ts';
import { criarChaoGrade, FORA_DA_GRADE } from '../../src/sim/chao-grade.ts';

/** Grade 21×21, passo 1 cm, amostrando o plano y = 0,5x + 0,2z + 0,01. */
function gradeDoPlano() {
  const n = 21, passo = 0.01, origem = -0.1;
  const alturas = new Float64Array(n * n);
  for (let iz = 0; iz < n; iz++) {
    for (let ix = 0; ix < n; ix++) alturas[iz * n + ix] = 0.5 * (origem + ix * passo) + 0.2 * (origem + iz * passo) + 0.01;
  }
  return criarChaoGrade({ n, passo, origem, alturas });
}

describe('chão', () => {
  it('plano: altura constante e normal para cima', () => {
    const c = criarChaoPlano(0.02);
    expect(c.altura(1, -3)).toBe(0.02);
    expect(c.normal(1, -3)).toEqual({ x: 0, y: 1, z: 0 });
  });

  it('grade de um plano reproduz a altura entre as amostras (bilinear é exata em plano)', () => {
    const g = gradeDoPlano();
    for (const [x, z] of [[0.0123, -0.0456], [-0.0999, 0.0999], [0.05, 0.05]] as const) {
      expect(g.altura(x, z)).toBeCloseTo(0.5 * x + 0.2 * z + 0.01, 12);
    }
  });

  it('grade de um plano dá a normal do plano por dentro', () => {
    const g = gradeDoPlano();
    const esperado = criarChaoInclinado(0.5, 0.2).normal(0, 0);
    const n = g.normal(0.031, -0.017);
    expect(n.x).toBeCloseTo(esperado.x, 12);
    expect(n.y).toBeCloseTo(esperado.y, 12);
    expect(n.z).toBeCloseTo(esperado.z, 12);
  });

  it('fora da grade o chão some (1 m abaixo) e a normal é para cima', () => {
    const g = gradeDoPlano();
    expect(g.altura(0.2, 0)).toBe(FORA_DA_GRADE);
    expect(g.normal(0, -0.5)).toEqual({ x: 0, y: 1, z: 0 });
  });
});
