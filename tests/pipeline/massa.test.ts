// claude---(pipeline-malhas)
import { describe, it, expect } from 'vitest';
import { propriedadesMassa, volumesPorEixo } from '../../pipeline/massa.ts';

/** Caixa [x0,x0+a]×[y0,y0+b]×[z0,z0+c], 12 triângulos, normais para fora. */
function caixa(x0: number, y0: number, z0: number, a: number, b: number, c: number, invertida = false): Float64Array {
  const p = (i: number, j: number, k: number): number[] => [x0 + i * a, y0 + j * b, z0 + k * c];
  const quads = [
    [p(0, 0, 0), p(0, 1, 0), p(1, 1, 0), p(1, 0, 0)], // z-
    [p(0, 0, 1), p(1, 0, 1), p(1, 1, 1), p(0, 1, 1)], // z+
    [p(0, 0, 0), p(1, 0, 0), p(1, 0, 1), p(0, 0, 1)], // y-
    [p(0, 1, 0), p(0, 1, 1), p(1, 1, 1), p(1, 1, 0)], // y+
    [p(0, 0, 0), p(0, 0, 1), p(0, 1, 1), p(0, 1, 0)], // x-
    [p(1, 0, 0), p(1, 1, 0), p(1, 1, 1), p(1, 0, 1)], // x+
  ];
  const out: number[] = [];
  for (const [q0, q1, q2, q3] of quads) {
    const tris = invertida ? [[q0, q2, q1], [q0, q3, q2]] : [[q0, q1, q2], [q0, q2, q3]];
    for (const tri of tris) for (const v of tri) out.push(...v!);
  }
  return new Float64Array(out);
}

const CASAS = 12;

describe('propriedadesMassa', () => {
  it('cubo unitário', () => {
    const r = propriedadesMassa(caixa(0, 0, 0, 1, 1, 1));
    expect(r.volume).toBeCloseTo(1, CASAS);
    expect(r.centro.x).toBeCloseTo(0.5, CASAS);
    expect(r.centro.y).toBeCloseTo(0.5, CASAS);
    expect(r.centro.z).toBeCloseTo(0.5, CASAS);
    for (const k of ['xx', 'yy', 'zz'] as const) expect(r.inercia[k]).toBeCloseTo(1 / 6, CASAS);
    for (const k of ['xy', 'yz', 'xz'] as const) expect(r.inercia[k]).toBeCloseTo(0, CASAS);
    expect(r.yMin).toBe(0);
    expect(r.yMax).toBe(1);
    expect(r.raioMax).toBeCloseTo(Math.SQRT2, CASAS);
  });

  it('cubo deslocado para [10,11]³ tem o mesmo tensor', () => {
    const r = propriedadesMassa(caixa(10, 10, 10, 1, 1, 1));
    expect(r.volume).toBeCloseTo(1, CASAS);
    expect(r.centro.x).toBeCloseTo(10.5, CASAS);
    for (const k of ['xx', 'yy', 'zz'] as const) expect(r.inercia[k]).toBeCloseTo(1 / 6, CASAS);
    for (const k of ['xy', 'yz', 'xz'] as const) expect(r.inercia[k]).toBeCloseTo(0, CASAS);
    expect(r.yMin).toBe(10);
    expect(r.yMax).toBe(11);
  });

  it('caixa 2×1×3 contra a fórmula analítica', () => {
    const [a, b, c] = [2, 1, 3];
    const r = propriedadesMassa(caixa(-1, 4, 7, a, b, c));
    const V = a * b * c;
    expect(r.volume).toBeCloseTo(V, CASAS);
    expect(r.inercia.xx).toBeCloseTo(((b * b + c * c) * V) / 12, CASAS);
    expect(r.inercia.yy).toBeCloseTo(((a * a + c * c) * V) / 12, CASAS);
    expect(r.inercia.zz).toBeCloseTo(((a * a + b * b) * V) / 12, CASAS);
    expect(r.inercia.xy).toBeCloseTo(0, CASAS);
    expect(r.centro.z).toBeCloseTo(8.5, CASAS);
  });

  it('produto de inércia tem sinal: tetraedro unitário', () => {
    // vértices (0,0,0) (1,0,0) (0,1,0) (0,0,1), normais para fora
    const t = new Float64Array([
      0, 0, 0, 0, 1, 0, 1, 0, 0,
      0, 0, 0, 1, 0, 0, 0, 0, 1,
      0, 0, 0, 0, 0, 1, 0, 1, 0,
      1, 0, 0, 0, 1, 0, 0, 0, 1,
    ]);
    const r = propriedadesMassa(t);
    expect(r.volume).toBeCloseTo(1 / 6, CASAS);
    expect(r.centro.x).toBeCloseTo(0.25, CASAS);
    // Ixy = -(∫xy dV - V·cx·cy) = -(1/120 - 1/96) = 1/480
    expect(r.inercia.xy).toBeCloseTo(1 / 480, CASAS);
    expect(r.inercia.yz).toBeCloseTo(1 / 480, CASAS);
    expect(r.inercia.xz).toBeCloseTo(1 / 480, CASAS);
  });

  it('winding invertido lança erro claro', () => {
    expect(() => propriedadesMassa(caixa(0, 0, 0, 1, 1, 1, true))).toThrow('volume negativo');
  });

  it('volumesPorEixo: iguais em malha fechada, diferentes se faltar uma tampa', () => {
    const c = caixa(3, -2, 5, 2, 1, 3);
    for (const v of volumesPorEixo(c)) expect(v).toBeCloseTo(6, CASAS);
    const aberta = c.slice(0, c.length - 18); // sem a face x+ (últimos 2 triângulos)
    const [vx, vy, vz] = volumesPorEixo(aberta);
    expect(Math.abs(vx - vy) + Math.abs(vy - vz)).toBeGreaterThan(0.1);
  });
});
