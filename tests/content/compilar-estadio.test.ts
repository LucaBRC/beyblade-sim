// claude---(content-teste-compilar-estadio)
import { describe, it, expect } from 'vitest';
import { compilarEstadio } from '../../src/content/compilar-estadio.ts';
import { validarModulos } from '../../src/content/carregar.ts';
import { base64Grade, modulosMinimos } from './fixtures.ts';

type Mod = { default: object };

describe('compilarEstadio', () => {
  it('decodifica a grade 3×3 em metros', () => {
    const d = validarModulos(modulosMinimos());
    expect(d.erros).toEqual([]);
    const e = compilarEstadio('e1', d);
    expect(e.n).toBe(3);
    expect(e.passo).toBeCloseTo(0.01, 12);
    expect(e.origem).toBeCloseTo(-0.01, 12);
    expect(e.alturas).toHaveLength(9);
    // valor i vale i × 0,5 mm
    for (let i = 0; i < 9; i++) expect(e.alturas[i]).toBeCloseTo(i * 0.0005, 12);
  });

  it('a escala vale para passo, origem e alturas', () => {
    const m = modulosMinimos();
    const est = (m['/data/estadios/e1.ts'] as Mod).default as { escala: object };
    m['/data/estadios/e1.ts'] = { default: { ...est, escala: { ...est.escala, si: 1.5 } } };
    const d = validarModulos(m);
    expect(d.erros).toEqual([]);
    const e = compilarEstadio('e1', d);
    expect(e.passo).toBeCloseTo(0.015, 12);
    expect(e.origem).toBeCloseTo(-0.015, 12);
    expect(e.alturas[8]).toBeCloseTo(8 * 0.0005 * 1.5, 12);
    expect(base64Grade()).toHaveLength(24);
  });

  it('estádio inexistente lança', () => {
    const d = validarModulos(modulosMinimos());
    expect(() => compilarEstadio('x', d)).toThrow("estádio 'x'");
  });
});
