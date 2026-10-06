// claude---(arena-lab)
// Chão analítico do laboratório: altura exata nas fórmulas fechadas e normal = gradiente exato da altura.
import { describe, it, expect } from 'vitest';
import { criarChaoLab, paredeDoChao } from '../../src/sim/chao-lab.ts';
import type { ParametrosLab } from '../../src/sim/chao-lab.ts';
import type { CristaLab } from '../../src/sim/perfil-lab.ts';
import { criarChaoPlano } from '../../src/sim/chao.ts';
import { entalheLab } from '../../src/content/compilar-lab.ts';

const grau = Math.PI / 180;
const T = Math.tan(10 * grau);
const perfil = (raioDisco: number) => ({ raioDisco, tangente: T, concordancia: 0.01, raioPiso: 0.3 });
const sem = (p: ParametrosLab['perfil'], cristas: CristaLab[] = []): ParametrosLab => ({ perfil: p, cristas, parede: null });
const crista = (sobre: Partial<CristaLab> = {}): CristaLab => ({
  raio: 0.19, altura: 0.002, perfil: 'cosseno', largura: 0.008, subida: 0, descida: 0, entalhes: [], ...sobre,
});

/** a normal tem de ser (−∂h/∂x, 1, −∂h/∂z) normalizada, com o gradiente por diferença central da própria altura */
function confereNormal(chao: ReturnType<typeof criarChaoLab>, x: number, z: number): number {
  const e = 1e-7;
  const hx = (chao.altura(x + e, z) - chao.altura(x - e, z)) / (2 * e);
  const hz = (chao.altura(x, z + e) - chao.altura(x, z - e)) / (2 * e);
  const l = Math.hypot(hx, 1, hz);
  const n = chao.normal(x, z);
  return Math.max(Math.abs(n.x + hx / l), Math.abs(n.y - 1 / l), Math.abs(n.z + hz / l));
}

describe('chão do laboratório', () => {
  it('tigela: cone T·(r − b/2) fora do centro, paraboloide no centro, plano fora do piso', () => {
    const chao = criarChaoLab(sem(perfil(0)));
    expect(chao.altura(0.1, 0)).toBeCloseTo(T * (0.1 - 0.005), 15);
    expect(chao.altura(0, -0.2)).toBeCloseTo(T * (0.2 - 0.005), 15);
    expect(chao.altura(0.005, 0)).toBeCloseTo((T * 0.005 * 0.005) / 0.02, 15);
    expect(chao.altura(0, 0)).toBe(0);
    expect(chao.normal(0, 0)).toEqual({ x: 0, y: 1, z: 0 });
    expect(chao.altura(0.35, 0)).toBeCloseTo(T * (0.3 - 0.005), 15);
    expect(chao.normal(0.35, 0)).toEqual({ x: 0, y: 1, z: 0 });
    const n = chao.normal(0.1, 0.1);
    const s = Math.sin(10 * grau);
    expect(n.x).toBeCloseTo((-s * Math.SQRT1_2), 14);
    expect(n.y).toBeCloseTo(Math.cos(10 * grau), 14);
  });

  it('disco: plano até r0 − b, concordância C¹ e rampa T·(r − r0)', () => {
    const chao = criarChaoLab(sem(perfil(0.08)));
    expect(chao.altura(0.06, 0)).toBe(0);
    expect(chao.normal(0.06, 0)).toEqual({ x: 0, y: 1, z: 0 });
    expect(chao.altura(0.2, 0)).toBeCloseTo(T * 0.12, 15);
    for (const r of [0.07, 0.09]) {
      expect(Math.abs(chao.altura(r + 1e-9, 0) - chao.altura(r - 1e-9, 0))).toBeLessThan(2e-9 * T * 1.001); // sem degrau: só a inclinação × 2 nm
      expect(confereNormal(chao, r + 1e-6, 0)).toBeLessThan(1e-6);
    }
  });

  it('crista em cosseno: pico A no raio, cos²(π·d/L) em volta; o entalhe a zera e ela volta na borda', () => {
    const c = crista({ entalhes: [entalheLab(0, 20 * grau, 4 * grau)] });
    const plano = { raioDisco: 0, tangente: 0, concordancia: 0.3, raioPiso: 0.3 };
    const chao = criarChaoLab(sem(plano, [c]));
    const em = (r: number, a: number) => chao.altura(r * Math.cos(a), r * Math.sin(a));
    expect(em(0.19, 90 * grau)).toBeCloseTo(0.002, 15);
    expect(em(0.191, 90 * grau)).toBeCloseTo(0.002 * Math.cos((Math.PI * 0.001) / 0.008) ** 2, 15);
    expect(em(0.195, 90 * grau)).toBe(0);
    expect(em(0.19, 0)).toBe(0);
    expect(em(0.19, 9.9 * grau)).toBe(0);
    expect(em(0.19, -14.1 * grau)).toBeCloseTo(0.002, 15);
    expect(em(0.19, 12 * grau)).toBeGreaterThan(0);
    expect(em(0.19, 12 * grau)).toBeLessThan(0.002);
  });

  it('crista em degrau: rampa de subida, topo e rampa de descida', () => {
    const c = crista({ perfil: 'degrau', largura: 0.004, subida: 0.002, descida: 0.001 });
    const chao = criarChaoLab(sem({ raioDisco: 0, tangente: 0, concordancia: 0.3, raioPiso: 0.3 }, [c]));
    expect(chao.altura(0, 0.187)).toBeCloseTo(0.001, 15); // meio da subida (de 186 a 188 mm)
    expect(chao.altura(0, 0.19)).toBeCloseTo(0.002, 15);
    expect(chao.altura(0, 0.1925)).toBeCloseTo(0.001, 15); // meio da descida (de 192 a 193 mm)
    expect(chao.altura(0, 0.194)).toBe(0);
  });

  it('a normal é o gradiente exato da altura em toda parte (perfil + cristas + entalhes)', () => {
    const cristas = [
      crista({ entalhes: [entalheLab(30 * grau, 20 * grau, 5 * grau)] }),
      crista({ raio: 0.12, perfil: 'degrau', largura: 0.004, subida: 0.002, descida: 0.003 })
    ];
    const chao = criarChaoLab(sem(perfil(0.08), cristas));
    let pior = 0;
    for (let i = 0; i < 400; i++) {
      const r = 0.002 + (0.29 * ((i * 0.6180339887) % 1)), a = (2 * Math.PI * ((i * 0.41421356) % 1));
      pior = Math.max(pior, confereNormal(chao, r * Math.cos(a), r * Math.sin(a)));
    }
    expect(pior).toBeLessThan(2e-6);
  });

  it('paredeDoChao: null no chão comum; no do laboratório, o pé no raio do piso, na altura do piso ali', () => {
    expect(paredeDoChao(criarChaoPlano())).toBeNull();
    expect(paredeDoChao(criarChaoLab(sem(perfil(0))))).toBeNull();
    const contato = { metal: { atrito: 0, restituicao: 0.5 }, plastico: { atrito: 0, restituicao: 0.5 }, borracha: { atrito: 0, restituicao: 0.5 } };
    const p: ParametrosLab = {
      perfil: perfil(0.08), cristas: [], parede: { sen: 1, cos: 0, externo: 0.32, segmentos: [{ altura: 0.04, setor: null }], contato }
    };
    const w = paredeDoChao(criarChaoLab(p))!;
    expect(w.raio).toBe(0.3);
    expect(w.base).toBeCloseTo(T * 0.22, 15);
  });
});
