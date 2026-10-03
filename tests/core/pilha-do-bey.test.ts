// claude---(pilha-assento)
// A pilha por assento: roda no hR, track sobe até a roda, clear wheel e face descem até encostar.
import { describe, it, expect } from 'vitest';
import { mapaDeCilindro } from '../../src/core/assento.ts';
import type { MapaDeAltura } from '../../src/core/assento.ts';
import { RAIO_DA_BORDA_MM, fundoDaBorda, pilhaPorAssento } from '../../src/core/pilha-do-bey.ts';

const P = 0.25;
const cil = (r: number, y0: number, y1: number) => ({ yMinMm: y0, mapa: mapaDeCilindro(r, y0, y1, P) });
/** anel: o cilindro sem as células a menos de rFuro do eixo */
function anel(r: number, rFuro: number, y0: number, y1: number) {
  const m = mapaDeCilindro(r, y0, y1, P);
  const topo = Float64Array.from(m.topo), fundo = Float64Array.from(m.fundo);
  for (let a = 0; a < m.nx; a++) {
    for (let b = 0; b < m.nz; b++) {
      const x = (m.i0 + a + 0.5) * P, z = (m.j0 + b + 0.5) * P;
      if (x * x + z * z < rFuro * rFuro) { topo[a * m.nz + b] = -Infinity; fundo[a * m.nz + b] = Infinity; }
    }
  }
  return { yMinMm: y0, mapa: { ...m, topo, fundo } satisfies MapaDeAltura };
}
/** roda em degrau: fundo yCubo a r < rBorda, yBorda fora; topo yTopo */
function degrau(r: number, rBorda: number, yCubo: number, yBorda: number, yTopo: number) {
  const m = mapaDeCilindro(r, yCubo, yTopo, P);
  const fundo = Float64Array.from(m.fundo);
  for (let a = 0; a < m.nx; a++) {
    for (let b = 0; b < m.nz; b++) {
      const x = (m.i0 + a + 0.5) * P, z = (m.j0 + b + 0.5) * P;
      if (fundo[a * m.nz + b] !== Infinity && x * x + z * z >= rBorda * rBorda) fundo[a * m.nz + b] = yBorda;
    }
  }
  return { yMinMm: yCubo, mapa: { ...m, fundo } satisfies MapaDeAltura };
}
const base = () => ({
  ponta: cil(3, 2, 10), // quadro da malha arbitrário de propósito
  track: cil(8, -50, -39.5),
  roda: cil(23, 0, 6),
  clearWheel: cil(21, 10, 12),
  face: cil(5, 0, 3),
});

describe('pilhaPorAssento (mm)', () => {
  it('cilindros: ponta no chão, roda no hR, track encosta embaixo da roda, clear wheel e face por cima', () => {
    const dy = pilhaPorAssento(15, base());
    expect(dy.ponta).toBe(-2);
    expect(dy.roda).toBe(15);
    expect(dy.track! - 39.5).toBeCloseTo(15, 12); // topo do track no fundo da roda
    expect(dy.clearWheel + 10).toBeCloseTo(21, 12); // fundo da cw no topo da roda
    expect(dy.face).toBeCloseTo(23, 12); // fundo da face no topo da cw
  });

  it('a face encosta na roda quando a clear wheel tem furo onde a face está', () => {
    const dy = pilhaPorAssento(15, { ...base(), clearWheel: anel(21, 6, 10, 12) });
    expect(dy.face).toBeCloseTo(21, 12);
  });

  it('a face encosta no que vier primeiro: clear wheel alta ganha da roda', () => {
    const dy = pilhaPorAssento(15, { ...base(), clearWheel: cil(21, 10, 14) });
    expect(dy.face).toBeCloseTo(25, 12);
  });

  it('o hR desloca roda, track, clear wheel e face juntos; a ponta fica', () => {
    const a = pilhaPorAssento(15, base()), b = pilhaPorAssento(16.5, base());
    expect(b.ponta).toBe(a.ponta);
    for (const c of ['track', 'roda', 'clearWheel', 'face'] as const) expect(b[c]! - a[c]!).toBeCloseTo(1.5, 12);
  });

  it('par obrigatório sem célula comum é erro', () => {
    expect(() => pilhaPorAssento(15, { ...base(), clearWheel: anel(21, 22, 10, 12) })).toThrow(/clearWheel/);
    expect(() => pilhaPorAssento(15, { ...base(), clearWheel: anel(21, 6, 10, 12), roda: anel(23, 6, 0, 6) })).toThrow(/face/);
  });

  // claude---(pilha-assento) o hR da fonte é o fundo da borda da roda (r ≥ 16 mm), não o do cubo
  it('roda com cubo mais fundo que a borda: a borda (r ≥ 16 mm) fica no hR, o cubo abaixo', () => {
    const roda = degrau(23, RAIO_DA_BORDA_MM, -1.5, 0.5, 6);
    expect(fundoDaBorda(roda.mapa)).toBeCloseTo(0.5, 12);
    const dy = pilhaPorAssento(15, { ...base(), roda });
    expect(dy.roda + 0.5).toBeCloseTo(15, 12); // borda no hR
    expect(dy.roda - 1.5).toBeCloseTo(13, 12); // cubo 2 mm abaixo
    expect(dy.track! - 39.5).toBeCloseTo(13, 12); // o track sobe até o cubo
  });

  // claude---(sistema-4d) fundo 4D: a ponta inclui o track; sem track, nada sobe até a roda
  it('sem track (fundo 4D): a pilha não tem track e as outras peças ficam onde estavam', () => {
    const { track: _t, ...semTrack } = base();
    const a = pilhaPorAssento(15, base()), b = pilhaPorAssento(15, semTrack);
    expect('track' in b).toBe(false);
    for (const c of ['ponta', 'roda', 'clearWheel', 'face'] as const) expect(b[c]).toBe(a[c]);
  });

  it('roda sem célula a r ≥ 16 mm é erro (não há borda para pôr no hR)', () => {
    expect(() => fundoDaBorda(mapaDeCilindro(12, 0, 6, P))).toThrow(/borda/);
    expect(() => pilhaPorAssento(15, { ...base(), roda: cil(12, 0, 6) })).toThrow(/borda/);
  });
});
