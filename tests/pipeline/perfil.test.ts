// claude---(pilha-assento)
// Perfil por célula de uma malha: o interior dos triângulos rasterizado pelo centro de cada célula.
import { describe, it, expect } from 'vitest';
import { perfilDaMalha, UNIDADE_PERFIL_MM } from '../../pipeline/perfil.ts';
import { decodificarPerfil, PASSO_PERFIL_MM } from '../../src/core/assento.ts';
import { esquemaPerfil } from '../../src/content/esquema-perfil.ts';
import { caixa, esfera } from './malhas-teste.ts';
import { geometriaDe } from '../../pipeline/geometria.ts';

const juntar = (...m: Float64Array[]) => Float64Array.from(m.flatMap((x) => [...x]));

describe('perfilDaMalha', () => {
  it('caixa: topo e fundo nas células cujo centro está dentro, grade recortada e válida no esquema', () => {
    // x ∈ [0,1; 1,1], z ∈ [−0,6; 0,4] → centros de célula dentro: i = 0..3 (0,125 … 0,875), j = −2..1 (−0,375 … 0,375)
    const p = perfilDaMalha(caixa(0.1, 2, -0.6, 1, 3, 1));
    expect(esquemaPerfil.safeParse(p).success).toBe(true);
    expect([p.passoMm, p.unidadeMm, p.i0, p.nx, p.j0, p.nz]).toEqual([PASSO_PERFIL_MM, UNIDADE_PERFIL_MM, 0, 4, -2, 4]);
    const m = decodificarPerfil(p);
    for (let k = 0; k < m.nx * m.nz; k++) {
      expect(m.topo[k]).toBeCloseTo(5, 9);
      expect(m.fundo[k]).toBeCloseTo(2, 9);
    }
  });

  it('duas caixas uma sobre a outra com vão: topo da de cima e fundo da de baixo; célula sem material fica vazia', () => {
    const p = perfilDaMalha(juntar(caixa(0.1, 0, 0.1, 2, 1, 2), caixa(0.1, 3, 0.1, 1, 1, 2)));
    const m = decodificarPerfil(p);
    const cel = (i: number, j: number) => m.topo[(i - m.i0) * m.nz + (j - m.j0)];
    expect(cel(1, 1)).toBeCloseTo(4, 9); // sob as duas
    expect(cel(6, 1)).toBeCloseTo(1, 9); // só a de baixo
    expect(m.fundo[(6 - m.i0) * m.nz + (1 - m.j0)]).toBeCloseTo(0, 9);
  });

  it('esfera: o topo segue a superfície (interpolação no triângulo, não só nos vértices)', () => {
    const m = decodificarPerfil(perfilDaMalha(esfera(3, 48)));
    const k = (0 - m.i0) * m.nz + (0 - m.j0); // célula com centro em (0,125; 0,125)
    expect(m.topo[k]).toBeGreaterThan(Math.sqrt(9 - 2 * 0.125 ** 2) - 0.01);
    expect(m.fundo[k]).toBeLessThan(-Math.sqrt(9 - 2 * 0.125 ** 2) + 0.01);
    let vazias = 0;
    for (const y of m.topo) if (y === -Infinity) vazias++;
    expect(vazias).toBeGreaterThan(0); // cantos da caixa fora do círculo
  });

  it('a geometria da peça leva o perfil da mesma malha', () => {
    const tri = caixa(0.1, 2, -0.6, 1, 3, 1);
    expect(geometriaDe({ id: 't', origem: 't.stl' }, tri).perfil).toEqual(perfilDaMalha(tri));
  });
});
