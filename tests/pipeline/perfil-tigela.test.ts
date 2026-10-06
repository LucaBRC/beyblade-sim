// claude---(tigela-lisa)
import { describe, it, expect } from 'vitest';
import { nnls } from '../../pipeline/nnls.ts';
import { ESCOLHA, ajustarPerfil, aplicarPerfil, aspereza, avaliarPerfil, desvioMaximo, escolherPerfil } from '../../pipeline/perfil-tigela.ts';
import type { PerfilTigela } from '../../pipeline/perfil-tigela.ts';
import { ANEIS_BB10, FAIXA_EMENDA_MM, Z0_BB10, perfilBb10 } from '../../pipeline/alturas-bb10-liso.ts';

describe('nnls (Lawson–Hanson)', () => {
  it('corta a componente negativa e acha o ótimo restrito', () => {
    expect(nnls([[1, 0], [0, 1]], [1, -1])).toEqual([1, 0]);
    // min (x − 2)² + (x + y − 1)² com x, y ≥ 0: livre dá y = −1; restrito, y = 0 e x = 1,5
    const [x, y] = nnls([[1, 0], [1, 1]], [2, 1]);
    expect(x).toBeCloseTo(1.5, 12);
    expect(y).toBe(0);
  });
  it('com solução positiva, é o mínimos quadrados comum', () => {
    const x = nnls([[1, 1], [1, 2], [1, 3]], [3, 5, 7]); // y = 1 + 2t
    expect(x[0]).toBeCloseTo(1, 10);
    expect(x[1]).toBeCloseTo(2, 10);
  });
});

describe('avaliarPerfil', () => {
  const p: PerfilTigela = { ra: 10, z0: 5, nos: [10, 13, 17, 20], curvaturas: [0, 0.2, 0.05, 0.3] };
  it('plano até ra e C2 nos nós (z, z′ e z″ contínuos)', () => {
    expect(avaliarPerfil(p, 3)).toEqual({ z: 5, z1: 0, z2: 0 });
    for (const r of p.nos) {
      const a = avaliarPerfil(p, r - 1e-9), b = avaliarPerfil(p, r + 1e-9);
      expect(Math.abs(a.z - b.z)).toBeLessThan(1e-8);
      expect(Math.abs(a.z1 - b.z1)).toBeLessThan(1e-8);
      expect(Math.abs(a.z2 - b.z2)).toBeLessThan(1e-8);
    }
  });
  it('aplicarPerfil: perfil puro a r ≤ fim − faixa, mistura C1 na faixa, entrada intacta fora e na cópia', () => {
    const g = { n: 9, passo: 4, origem: -16 }; // r até 22,6 mm; fim do perfil = 20 mm
    const entrada = new Float64Array(81).fill(99);
    const saida = aplicarPerfil(entrada, g, p, 4);
    for (let i = 0; i < 81; i++) {
      const r = Math.hypot(-16 + (i % 9) * 4, -16 + Math.floor(i / 9) * 4), z = avaliarPerfil(p, r).z;
      if (r <= 16) expect(saida[i]).toBe(z);
      else if (r >= 20) expect(saida[i]).toBe(99);
      else expect(saida[i]).toBeGreaterThan(Math.min(z, 99) - 1e-9);
    }
    expect(entrada.every((v) => v === 99)).toBe(true);
  });
  it("z' é a derivada de z e z'' a de z' (diferença central)", () => {
    for (const r of [11, 14.5, 18, 19.9]) {
      const e = 1e-5, a = avaliarPerfil(p, r);
      expect((avaliarPerfil(p, r + e).z - avaliarPerfil(p, r - e).z) / (2 * e)).toBeCloseTo(a.z1, 6);
      expect((avaliarPerfil(p, r + e).z1 - avaliarPerfil(p, r - e).z1) / (2 * e)).toBeCloseTo(a.z2, 6);
    }
  });
});

describe('perfil da tigela do BB-10 (5 anéis do bb_1.obj, tabela do gerador)', () => {
  const tigela = ANEIS_BB10;

  it('a tabela são 5 anéis de 32 vértices, do disco plano até o vinco de 162 mm', () => {
    expect(tigela.map((a) => a.vertices)).toEqual([32, 32, 32, 32, 32]);
    expect(tigela[0]!.y).toBe(Z0_BB10);
    expect(FAIXA_EMENDA_MM).toBe(3 * 1.5);
  });

  it('o perfil escolhido: ra 90 mm, 19 segmentos, desvio nos anéis ≤ 55 µm, convexo, crescente e plano até ra ≥ 80 mm', () => {
    const p = perfilBb10();
    expect(p.ra).toBe(90);
    expect(p.nos.length - 1).toBe(19);
    expect(desvioMaximo(p, tigela)).toBeLessThanOrEqual(ESCOLHA.desvioMax);
    expect(p.ra).toBeGreaterThanOrEqual(80);
    for (let r = p.ra; r <= tigela[4]!.r; r += 0.05) {
      const a = avaliarPerfil(p, r);
      expect(a.z1).toBeGreaterThanOrEqual(0);
      expect(a.z2).toBeGreaterThanOrEqual(0);
    }
  });

  it('escolherPerfil devolve, numa grade pequena, o candidato de menor ∫z‴² entre os que cabem no desvio', () => {
    const grade = { ras: [86, 90], passos: [4, 6], lambdas: [1, 10, 100], desvioMax: 0.055 };
    const fim = tigela[4]!.r;
    const cabem = grade.ras.flatMap(
      (ra) => grade.passos.flatMap((h) => grade.lambdas.map((l) => ajustarPerfil(tigela, Z0_BB10, ra, Math.ceil((fim - ra) / h), l)))
    )
      .filter((p) => desvioMaximo(p, tigela) <= grade.desvioMax);
    expect(cabem.length).toBeGreaterThan(1);
    const menor = Math.min(...cabem.map(aspereza));
    expect(aspereza(escolherPerfil(tigela, Z0_BB10, grade))).toBe(menor);
  });
});
