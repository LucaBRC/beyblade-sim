// claude---(pilha-assento)
// Assento por célula: decodificação do perfil, cilindro, erosão e folga mínima entre o topo de uma peça e o fundo de outra.
import { describe, it, expect } from 'vitest';
import { VAZIO_PERFIL, decodificarPerfil, erodir, folgaMinima, mapaDeCilindro } from '../../src/core/assento.ts';
import type { MapaDeAltura } from '../../src/core/assento.ts';

const b64 = (valores: number[]): string => {
  const bytes = new Uint8Array(valores.length * 2);
  const v = new DataView(bytes.buffer);
  valores.forEach((x, i) => v.setUint16(2 * i, x, true));
  return Buffer.from(bytes).toString('base64');
};
/** "linha" em i = i0 … i0+n−1, repetida em 3 fileiras de z (j = −1, 0, 1, para a erosão 2D); null = célula vazia */
function linha(topo: (number | null)[], fundo: (number | null)[], i0 = 0): MapaDeAltura {
  const tres = (v: (number | null)[], vazio: number) => Float64Array.from(v.flatMap((y) => [y, y, y]), (y) => (y === null ? vazio : y));
  return { passoMm: 1, i0, j0: -1, nx: topo.length, nz: 3, topo: tres(topo, -Infinity), fundo: tres(fundo, Infinity) };
}
/** a fileira do meio (j = 0) */
const meio = (a: Float64Array) => [...a].filter((_, k) => k % 3 === 1);

describe('decodificarPerfil', () => {
  it('unidade, base e célula vazia', () => {
    const m = decodificarPerfil({
      passoMm: 0.25, i0: -1, j0: 2, nx: 1, nz: 3, baseMm: -0.5, unidadeMm: 0.001,
      topo: b64([1000, VAZIO_PERFIL, 1]), fundo: b64([0, VAZIO_PERFIL, 1]),
    });
    expect([m.passoMm, m.i0, m.j0, m.nx, m.nz]).toEqual([0.25, -1, 2, 1, 3]);
    expect(m.topo[0]).toBeCloseTo(0.5, 12);
    expect(m.fundo[0]).toBeCloseTo(-0.5, 12);
    expect(m.topo[1]).toBe(-Infinity);
    expect(m.fundo[1]).toBe(Infinity);
    expect(m.topo[2]).toBeCloseTo(-0.499, 12);
  });
});

describe('mapaDeCilindro', () => {
  it('células com o centro dentro do raio: topo yMax e fundo yMin; fora, vazias', () => {
    const m = mapaDeCilindro(1, 2, 5, 0.25);
    const cel = (i: number, j: number) => (i - m.i0) * m.nz + (j - m.j0);
    expect(m.topo[cel(0, 0)]).toBe(5);
    expect(m.fundo[cel(-1, -1)]).toBe(2);
    expect(m.topo[cel(3, 0)]).toBe(5); // centro em 0,875 mm
    expect(m.topo[cel(3, 3)]).toBe(-Infinity); // centro a 1,24 mm
    let n = 0;
    for (const y of m.topo) if (y === 5) n++;
    expect(n).toBeGreaterThan(Math.PI * 16 * 0.9);
    expect(n).toBeLessThan(Math.PI * 16 * 1.1);
  });
});

describe('folgaMinima (fundo de cima − topo de baixo, mínimo nas células comuns)', () => {
  it('plano sobre plano', () => {
    expect(folgaMinima(linha([2, 2, 2], [0, 0, 0]), linha([9, 9, 9], [5, 5, 5]))).toBe(3);
  });

  it('pino no furo: a célula do furo não restringe', () => {
    const baixo = linha([2, 10, 2], [0, 0, 0]); // pino de 10 no meio
    const cima = linha([9, null, 9], [3, null, 3]); // furo no meio
    expect(folgaMinima(baixo, cima)).toBe(1);
  });

  it('grades deslocadas: só a interseção conta; sem célula comum dá +∞', () => {
    expect(folgaMinima(linha([0, 7], [0, 0], 0), linha([9, 9], [8, 1], 1))).toBe(1);
    expect(folgaMinima(linha([0], [0], 0), linha([9], [8], 5))).toBe(Infinity);
  });
});

describe('erodir', () => {
  // degrau na peça de baixo: topo 0 em i < 5, 10 em i ≥ 5
  const degrau = linha([0, 0, 0, 0, 0, 10, 10, 10, 10, 10], new Array(10).fill(-1));
  const cimaAte = (ultima: number) => linha(
    Array.from({ length: 10 }, (_, i) => (i <= ultima ? 20 : null)),
    Array.from({ length: 10 }, (_, i) => (i <= ultima ? 1 : null)),
  );

  it('interferência de 1 célula numa parede: k = 0 a vê, k = 1 a resolve', () => {
    expect(folgaMinima(degrau, cimaAte(5))).toBe(-9);
    expect(folgaMinima(erodir(degrau, 1), erodir(cimaAte(5), 1))).toBe(1);
  });

  it('interferência de 3 células: k = 1 não resolve', () => {
    expect(folgaMinima(erodir(degrau, 1), erodir(cimaAte(7), 1))).toBe(-9);
  });

  it('topo vira o mínimo e fundo o máximo da vizinhança; a borda da peça fica vazia', () => {
    const e = erodir(linha([3, 5, 4, 6], [1, 0, 2, 1]), 1);
    expect(meio(e.topo)).toEqual([-Infinity, 3, 4, -Infinity]);
    expect(meio(e.fundo)).toEqual([Infinity, 2, 2, Infinity]);
    expect([...e.topo].filter((_, k) => k % 3 !== 1).every((y) => y === -Infinity)).toBe(true); // fileiras da borda
    expect(erodir(degrau, 0)).toBe(degrau);
  });
});
