// claude---(massa-aberta)
import { describe, it, expect } from 'vitest';
import { construirArvore, enrolamento, enrolamentoExato } from '../../pipeline/enrolamento.ts';
import { caixa, caixaSemFace, esfera } from './malhas-teste.ts';

describe('número de enrolamento generalizado', () => {
  it('cubo fechado: 1 dentro, 0 fora (exato e pela árvore)', () => {
    const c = caixa(2, -1, 5, 1, 1, 1);
    const arv = construirArvore(c);
    for (const f of [enrolamentoExato, (t: Float64Array, x: number, y: number, z: number) => enrolamento(arv, x, y, z)]) {
      expect(f(c, 2.5, -0.5, 5.5)).toBeCloseTo(1, 9);
      expect(f(c, 2.1, -0.9, 5.9)).toBeCloseTo(1, 9);
      expect(f(c, 4, -0.5, 5.5)).toBeCloseTo(0, 9);
      expect(f(c, 2.5, 7, 5.5)).toBeCloseTo(0, 9);
    }
  });

  it('cubo sem a face x+: pontos internos ficam acima de 0,5, inclusive perto do buraco', () => {
    const c = caixaSemFace(0, 0, 0, 1, 1, 1);
    const arv = construirArvore(c);
    expect(enrolamento(arv, 0.5, 0.5, 0.5)).toBeGreaterThan(0.5);
    expect(enrolamento(arv, 0.95, 0.5, 0.5)).toBeGreaterThan(0.5);
    expect(enrolamento(arv, 0.95, 0.5, 0.5)).toBeLessThan(1);
    expect(enrolamento(arv, 3, 0.5, 0.5)).toBeLessThan(0.5);
  });

  it('a árvore concorda com a soma exata em pontos espalhados (esfera aberta)', () => {
    const e = esfera(1, 24).slice(0, -9 * 80); // buraco perto do polo sul
    const arv = construirArvore(e);
    let pior = 0;
    for (let i = 0; i < 400; i++) {
      const [x, y, z] = [Math.sin(i * 1.7) * 2, Math.cos(i * 2.3) * 2, Math.sin(i * 0.9 + 1) * 2];
      pior = Math.max(pior, Math.abs(enrolamento(arv, x, y, z) - enrolamentoExato(e, x, y, z)));
    }
    expect(pior).toBeLessThan(0.02); // dipolo de ordem 0 com BETA = 3: erro em w de ~1e-2, longe do limiar 0,5 nas peças
  });

  it('esfera fechada: 1 dentro e 0 longe', () => {
    const arv = construirArvore(esfera(1, 10));
    expect(enrolamento(arv, 0.2, 0.1, -0.3)).toBeCloseTo(1, 3);
    expect(enrolamento(arv, 5, 0, 0)).toBeCloseTo(0, 3);
  });
});
