// claude---(confiavel-geometria)
import { describe, it, expect } from 'vitest';
import { corpos } from '../../pipeline/quina/componentes.ts';
import { compararYR } from '../../pipeline/quina/identidade.ts';
import { altRaio, genericas, indexar, parGeometrico } from '../../pipeline/quina/confiavel.ts';

/** Tetraedro de volume 1/6, normais para fora, deslocado; `dup` repete um triângulo (mesmos vértices, outra assinatura). */
const tetra = (dx: number, escala = 1, dup = false): number[] => {
  const A = [0, 0, 0], B = [escala, 0, 0], C = [0, escala, 0], D = [0, 0, escala];
  const t = [A, C, B, A, B, D, A, D, C, B, C, D];
  return [...t, ...(dup ? [A, C, B] : [])].flatMap((p) => [p[0]! + dx, p[1]!, p[2]!]);
};
const corpo = (xs: number[]) => corpos(Float64Array.from(xs))[0]!;

describe('confiavel: par pela geometria', () => {
  it('mesma malha com triangulação diferente casa pela geometria', () => {
    const a = corpo(tetra(3, 2, true)), b = corpo(tetra(3, 2));
    expect(a.nTri).not.toBe(b.nTri);
    const dump = [{ parte: 'XX_1', corpo: b, ...altRaio(b, 1) }];
    expect(parGeometrico(a, 1, dump)?.parte).toBe('XX_1');
  });
  it('malha diferente não casa', () => {
    const dump = [{ parte: 'XX_1', corpo: corpo(tetra(3, 2)), ...altRaio(corpo(tetra(3, 2)), 1) }];
    expect(parGeometrico(corpo(tetra(3, 2.4)), 1, dump)).toBeNull();
  });
  it('assinatura repetida em 3 peças ou mais é genérica', () => {
    const c = corpo(tetra(0));
    const tab = indexar(
      [{ parte: 'MW_A', corpos: [c] }, { parte: 'MW_B', corpos: [c] }, { parte: 'MW_C', corpos: [c] }, { parte: 'MW_D', corpos: [corpo(tetra(0, 3))] }], 0
    );
    const g = genericas(tab);
    expect(g.size).toBe(1);
  });
  it('altRaio e compararYR aguentam 300 mil vértices (sem Math.max(...lista))', () => {
    // claude---(confiavel-geometria) passo de 1e-2 e alcance 0,01 (o do plano, 1e-3 e alcance 1, ficava quadrático: 144 s)
    const muitos: number[] = [];
    for (let i = 0; i < 100_000; i++) muitos.push(i * 1e-2, 0, 0, i * 1e-2, 1, 0, i * 1e-2, 0, 1);
    const t = Float64Array.from(muitos);
    expect(() => altRaio({ triangulos: t } as never, 1)).not.toThrow();
    expect(() => compararYR(t, t, 0.05, 0.01, 1, 1)).not.toThrow();
  });
});
