// claude---(massa-aberta)
import { describe, it, expect } from 'vitest';
import { geometriaDe, medirGeometria } from '../../pipeline/geometria.ts';
import type { Fonte } from '../../pipeline/fontes.ts';
import { caixa, caixaSemFace } from './malhas-teste.ts';

const fonte: Fonte = { id: 'teste', origem: 'teste.stl' };

describe('geometriaDe escolhe o método pela abertura da malha', () => {
  it('malha fechada: divergência, sem passo, com hash da entrada', () => {
    const g = geometriaDe(fonte, caixa(0, 0, 0, 2, 3, 4)); // mm
    expect(g.metodo).toBe('divergencia');
    expect(g.passoMm).toBeUndefined();
    expect(g.malhaHash).toMatch(/^[0-9a-f]{16}$/);
    expect(g.volume).toBeCloseTo(24e-9, 18);
  });

  it('malha aberta: voxel de 0,25 mm; o volume é o do sólido cheio (±1%) e o hash segue a entrada', () => {
    const aberta = caixaSemFace(0, 0, 0, 4, 4, 4);
    const g = geometriaDe(fonte, aberta);
    expect(g.metodo).toBe('voxel');
    expect(g.passoMm).toBe(0.25);
    expect(Math.abs(g.volume / 64e-9 - 1)).toBeLessThan(0.01);
    expect(g.malhaHash).toBe(geometriaDe(fonte, aberta).malhaHash);
    expect(g.malhaHash).not.toBe(geometriaDe(fonte, caixa(0, 0, 0, 4, 4, 4)).malhaHash);
  });

  it('medirGeometria devolve também a abertura e a fração incerta do voxel', () => {
    const m = medirGeometria(fonte, caixaSemFace(0, 0, 0, 4, 4, 4));
    expect(m.abertura).toBeGreaterThan(2);
    expect(m.fracaoIncerta).toBeGreaterThanOrEqual(0);
    expect(medirGeometria(fonte, caixa(0, 0, 0, 4, 4, 4)).fracaoIncerta).toBeNull();
  });
});
