// claude---(massa-aberta)
import { describe, it, expect } from 'vitest';
import { propriedadesMassa, aberturaPercentual } from '../../pipeline/massa.ts';
import { propriedadesMassaVoxel } from '../../pipeline/massa-voxel.ts';
import { propriedadesDaPeca } from '../../pipeline/propriedades.ts';
import { caixa, caixaSemFace, esfera } from './malhas-teste.ts';

describe('propriedadesMassaVoxel', () => {
  it('cubo alinhado à grade: volume, centro e inércia exatos', () => {
    const r = propriedadesMassaVoxel(caixa(10, -3, 4, 1, 1, 1), 0.125);
    expect(r.volume).toBeCloseTo(1, 9);
    expect(r.centro.x).toBeCloseTo(10.5, 9);
    expect(r.centro.y).toBeCloseTo(-2.5, 9);
    expect(r.centro.z).toBeCloseTo(4.5, 9);
    for (const k of ['xx', 'yy', 'zz'] as const) expect(r.inercia[k]).toBeCloseTo(1 / 6, 9);
    for (const k of ['xy', 'yz', 'xz'] as const) expect(r.inercia[k]).toBeCloseTo(0, 9);
    expect([r.yMin, r.yMax]).toEqual([-3, -2]);
    expect(r.passo).toBe(0.125);
  });

  it('caixa 2×1×3 contra a fórmula analítica', () => {
    const r = propriedadesMassaVoxel(caixa(-1, 4, 7, 2, 1, 3), 0.25);
    expect(r.volume).toBeCloseTo(6, 9);
    expect(r.inercia.xx).toBeCloseTo((10 * 6) / 12, 9);
    expect(r.inercia.yy).toBeCloseTo((13 * 6) / 12, 9);
    expect(r.inercia.zz).toBeCloseTo((5 * 6) / 12, 9);
  });

  it('esfera fechada: bate com a divergência (volume e inércia) em 1%', () => {
    const e = esfera(1, 40, 0.3, -0.2, 0.1);
    const d = propriedadesMassa(e);
    const v = propriedadesMassaVoxel(e, 0.05);
    expect(Math.abs(v.volume / d.volume - 1)).toBeLessThan(0.01);
    for (const k of ['xx', 'yy', 'zz'] as const) expect(Math.abs(v.inercia[k] / d.inercia[k] - 1)).toBeLessThan(0.01);
    expect(Math.abs(v.centro.x - d.centro.x)).toBeLessThan(0.01);
  });

  it('cubo sem uma face: o voxel recupera o volume do cubo cheio (±1%) e a divergência erra', () => {
    const aberta = caixaSemFace(2, -1, 5, 1, 1, 1);
    const v = propriedadesMassaVoxel(aberta, 0.1);
    expect(Math.abs(v.volume - 1)).toBeLessThan(0.01);
    expect(Math.abs(v.centro.y + 0.5)).toBeLessThan(0.02);
    expect(Math.abs(propriedadesMassa(aberta).volume - 1)).toBeGreaterThan(0.01);
  });

  it('é determinístico: duas execuções dão exatamente o mesmo resultado', () => {
    const aberta = caixaSemFace(0, 0, 0, 1, 2, 1.5);
    expect(propriedadesMassaVoxel(aberta, 0.1)).toEqual(propriedadesMassaVoxel(aberta, 0.1));
  });

  it('informa a fração de voxels com enrolamento incerto (0,5 a 0,6)', () => {
    expect(propriedadesMassaVoxel(caixa(0, 0, 0, 1, 1, 1), 0.125).fracaoIncerta).toBe(0);
    expect(propriedadesMassaVoxel(caixaSemFace(0, 0, 0, 1, 1, 1), 0.1).fracaoIncerta).toBeGreaterThanOrEqual(0);
  });
});

describe('aberturaPercentual e propriedadesDaPeca', () => {
  it('malha fechada tem abertura ~0 e usa a divergência', () => {
    const c = caixa(1, 2, 3, 2, 1, 3);
    expect(aberturaPercentual(c)).toBeLessThan(1e-9);
    const r = propriedadesDaPeca(c);
    expect(r.metodo).toBe('divergencia');
    expect(r.propriedades.volume).toBeCloseTo(6, 12);
  });

  it('malha aberta (> 2%) usa o voxel e acerta o volume em 1%', () => {
    const aberta = caixaSemFace(1, 2, 3, 1, 1, 1);
    expect(aberturaPercentual(aberta)).toBeGreaterThan(2);
    const r = propriedadesDaPeca(aberta, 0.1);
    expect(r.metodo).toBe('voxel');
    expect(Math.abs(r.propriedades.volume - 1)).toBeLessThan(0.01);
  });
});
