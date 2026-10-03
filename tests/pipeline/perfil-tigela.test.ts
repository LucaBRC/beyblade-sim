// claude---(tigela-spline)
import { describe, it, expect } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { ACERVO } from '../../pipeline/fontes.ts';
import { lerObj } from '../../pipeline/malha.ts';
import { nnls } from '../../pipeline/nnls.ts';
import { ESCOLHA, ajustarPerfil, aneisDaMalha, aplicarPerfil, aspereza, avaliarPerfil, desvioMaximo, escolherPerfil } from '../../pipeline/perfil-tigela.ts';
import type { PerfilTigela } from '../../pipeline/perfil-tigela.ts';
import { ORIGEM_BB10, perfilBb10 } from '../../pipeline/alturas-bb10.ts';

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
  it('aplicarPerfil troca só os nós a r ≤ último nó e não mexe na grade de entrada', () => {
    const g = { n: 5, passo: 10, origem: -20 }; // nós a 0, 10, 14,1, 20, 22,4 e 28,3 mm do centro
    const entrada = new Float64Array(25).fill(99);
    const saida = aplicarPerfil(entrada, g, p);
    for (let i = 0; i < 25; i++) {
      const r = Math.hypot(-20 + (i % 5) * 10, -20 + Math.floor(i / 5) * 10);
      expect(saida[i]).toBe(r <= 20 ? avaliarPerfil(p, r).z : 99);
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

describe.skipIf(!existsSync(ACERVO))('perfil da tigela do BB-10 (acervo)', () => {
  const malhas = lerObj(readFileSync(join(ACERVO, ORIGEM_BB10), 'utf8'));
  const tigela = aneisDaMalha(malhas.filter((m) => ['mesh2', 'mesh4'].includes(m.nome.split('_')[0]!)));

  it('a tigela do dump são 5 anéis de 32 vértices', () => {
    expect(tigela.map((a) => a.vertices)).toEqual([32, 32, 32, 32, 32]);
    [95.43, 116.84, 137.39, 152.66, 162.06].forEach((r, i) => expect(Math.abs(tigela[i]!.r - r)).toBeLessThan(0.01));
    [11.362, 15.362, 21.169, 29.009, 37.515].forEach((y, i) => expect(Math.abs(tigela[i]!.y - y)).toBeLessThan(0.001));
  });

  it('o perfil escolhido: desvio nos anéis ≤ 55 µm, convexo, crescente e plano até ra ≥ 80 mm', () => {
    const p = perfilBb10(malhas);
    const desvios = tigela.map((a) => avaliarPerfil(p, a.r).z - a.y);
    const rms = Math.sqrt(desvios.reduce((s, d) => s + d * d, 0) / desvios.length);
    console.log(`perfil: ra ${p.ra} mm, ${p.nos.length - 1} segmentos; desvio nos anéis ${desvios.map((d) => (d * 1000).toFixed(1)).join(' / ')} µm, ` +
      `máx ${(desvioMaximo(p, tigela) * 1000).toFixed(1)}, RMS ${(rms * 1000).toFixed(1)} µm`);
    expect(desvioMaximo(p, tigela)).toBeLessThanOrEqual(ESCOLHA.desvioMax);
    expect(p.ra).toBeGreaterThanOrEqual(80);
    for (let r = p.ra; r <= tigela[4]!.r; r += 0.05) {
      const a = avaliarPerfil(p, r);
      expect(a.z1).toBeGreaterThanOrEqual(0);
      expect(a.z2).toBeGreaterThanOrEqual(0);
    }
  });

  it('escolherPerfil devolve, numa grade pequena, o candidato de menor ∫z‴² entre os que cabem no desvio', () => {
    const z0 = aneisDaMalha(malhas.filter((m) => m.nome.startsWith('mesh0_')))[0]!.y;
    const grade = { ras: [86, 90], passos: [4, 6], lambdas: [1, 10, 100], desvioMax: 0.055 };
    const fim = tigela[4]!.r;
    const cabem = grade.ras.flatMap((ra) => grade.passos.flatMap((h) => grade.lambdas.map((l) => ajustarPerfil(tigela, z0, ra, Math.ceil((fim - ra) / h), l))))
      .filter((p) => desvioMaximo(p, tigela) <= grade.desvioMax);
    expect(cabem.length).toBeGreaterThan(1);
    const menor = Math.min(...cabem.map(aspereza));
    expect(aspereza(escolherPerfil(tigela, z0, grade))).toBe(menor);
  });
});
