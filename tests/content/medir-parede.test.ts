// claude---(estadio-real)
import { describe, it, expect } from 'vitest';
import { medirParede, alturaNaGrade } from '../../src/content/medir-parede.ts';
import type { EstadioCompilado } from '../../src/content/compilar-estadio.ts';

/** Anel de parede (altura 50 mm) entre r = interno e externo, sobre piso de 5 mm; grade de lado n·passo. */
function aneis(interno: number, externo: number, n = 401, passo = 0.001): EstadioCompilado {
  const origem = -((n - 1) / 2) * passo;
  const alturas = new Float64Array(n * n);
  for (let iz = 0; iz < n; iz++) {
    for (let ix = 0; ix < n; ix++) {
      const r = Math.hypot(origem + ix * passo, origem + iz * passo);
      alturas[iz * n + ix] = r >= interno && r <= externo ? 0.05 : 0.005;
    }
  }
  return { n, passo, origem, alturas };
}

describe('medirParede', () => {
  it('acha as bordas e o meio do anel de parede (±1 mm)', () => {
    const p = medirParede(aneis(0.15, 0.17));
    expect(Math.abs(p.interno - 0.15)).toBeLessThan(0.001);
    expect(Math.abs(p.externo - 0.17)).toBeLessThan(0.001);
    expect(p.anel).toBeCloseTo((p.interno + p.externo) / 2, 12);
  });

  it('acompanha a escala: a grade 1,5× dá medidas 1,5×', () => {
    const a = medirParede(aneis(0.15, 0.17));
    const g = aneis(0.15, 0.17);
    const b = medirParede({ n: g.n, passo: g.passo * 1.5, origem: g.origem * 1.5, alturas: g.alturas.map((h) => h * 1.5) });
    expect(b.interno / a.interno).toBeCloseTo(1.5, 6);
    expect(b.externo / a.externo).toBeCloseTo(1.5, 6);
    expect(b.anel / a.anel).toBeCloseTo(1.5, 6);
  });

  it('parede cortada pela borda da grade (ou sem parede) lança erro com "anel"', () => {
    expect(() => medirParede(aneis(0.15, 0.5))).toThrow(/anel/);
    expect(() => medirParede(aneis(0.5, 0.6))).toThrow(/anel/);
  });

  it('alturaNaGrade interpola bilinear e lança fora da grade', () => {
    const g: EstadioCompilado = { n: 2, passo: 1, origem: 0, alturas: Float64Array.from([0, 2, 4, 6]) };
    expect(alturaNaGrade(g, 0.5, 0.5)).toBeCloseTo(3, 12);
    expect(alturaNaGrade(g, 1, 0)).toBeCloseTo(2, 12);
    expect(() => alturaNaGrade(g, 1.5, 0)).toThrow(/anel/);
  });
});
