// claude---(f3-normal)
// fisica.normalGradienteExato: a normal do chão de grade é o gradiente exato da bilinear da célula (a mesma que dá a altura).
// Desligada, os bits são os de sempre (comparada com a cópia congelada do chão); ligada, a normal bate com o gradiente numérico
// de altura() num estádio real (BB-10) em faces íngremes; o toggle só chega ao chão ligado.
import { describe, it, expect } from 'vitest';
import { criarChaoGrade } from '../../src/sim/chao-grade.ts';
import type { AmostraChao } from '../../src/sim/chao.ts';
import { compilarEstadio } from '../../src/content/compilar-estadio.ts';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';
import { criarChaoGradeCongelado } from './chao-grade-congelado.ts';

const dados = await carregarDadosNode();
const ligado = { ...dados, tuning: { ...dados.tuning, 'fisica.normalGradienteExato': 1 } };
const grade = compilarEstadio('bb10', dados);
const gradeLigada = compilarEstadio('bb10', ligado);
const chaoOff = criarChaoGrade(grade), chaoOn = criarChaoGrade(gradeLigada);

/** pontos no interior das células (pesos 0,15…0,85), varrendo a grade de 7 em 7 células */
function pontos(): [number, number][] {
  const r: [number, number][] = [];
  for (let iz = 3; iz < grade.n - 3; iz += 7) for (let ix = 3; ix < grade.n - 3; ix += 7) {
    r.push(
      [
        grade.origem + (ix + 0.15 + 0.7 * ((ix * 7 + iz * 3) % 10) / 10) * grade.passo,
        grade.origem + (iz + 0.85 - 0.7 * ((ix * 5 + iz) % 10) / 10) * grade.passo
      ]
    );
  }
  return r;
}
const E = 1e-7; // m, bem menor que a célula: a diferença central fica na mesma célula e a bilinear é exata ali
const inclinacao = (c: ReturnType<typeof criarChaoGrade>, x: number, z: number) => ({
  hx: (c.altura(x + E, z) - c.altura(x - E, z)) / (2 * E), hz: (c.altura(x, z + E) - c.altura(x, z - E)) / (2 * E),
});
/** ângulo (rad) entre a normal do chão e (−hx, 1, −hz) normalizado, pelo seno do produto vetorial (preciso perto de 0) */
function desvio(c: ReturnType<typeof criarChaoGrade>, x: number, z: number): number {
  const { hx, hz } = inclinacao(c, x, z), l = Math.sqrt(hx * hx + 1 + hz * hz);
  const a = { x: -hx / l, y: 1 / l, z: -hz / l }, n = c.normal(x, z);
  const cx = a.y * n.z - a.z * n.y, cy = a.z * n.x - a.x * n.z, cz = a.x * n.y - a.y * n.x;
  return Math.asin(Math.min(1, Math.sqrt(cx * cx + cy * cy + cz * cz)));
}

describe('normalGradienteExato (chão de grade)', () => {
  it('desligada: a normal e a consulta combinada são as de sempre, bit a bit', () => {
    expect(grade.normalExata).toBeUndefined();
    const { ressalto: _r, ...semCrista } = grade; // a cópia congelada não conhece a crista analítica (o chao-bits.test.ts faz igual); com ela, os replays
    const velho = criarChaoGradeCongelado(semCrista), novo = criarChaoGrade(semCrista);
    const s: AmostraChao = { altura: 0, nx: 0, ny: 0, nz: 0 };
    let n = 0;
    for (const [x, z] of pontos()) {
      const a = novo.normal(x, z), b = velho.normal(x, z);
      expect(Object.is(a.x, b.x) && Object.is(a.y, b.y) && Object.is(a.z, b.z)).toBe(true);
      novo.alturaENormal!(x, z, s);
      expect(Object.is(s.nx, a.x) && Object.is(s.ny, a.y) && Object.is(s.nz, a.z) && Object.is(s.altura, velho.altura(x, z))).toBe(true);
      n++;
    }
    expect(n).toBeGreaterThan(300);
  });

  it('ligada: a normal bate com o gradiente numérico de altura() (< 1e-6 rad), inclusive nas faces íngremes', () => {
    let ingremes = 0, piorOn = 0, piorOff = 0;
    const s: AmostraChao = { altura: 0, nx: 0, ny: 0, nz: 0 };
    for (const [x, z] of pontos()) {
      const { hx, hz } = inclinacao(chaoOn, x, z);
      if (Math.sqrt(hx * hx + hz * hz) > 0.7) ingremes++; // ≥ 35°
      piorOn = Math.max(piorOn, desvio(chaoOn, x, z)); piorOff = Math.max(piorOff, desvio(chaoOff, x, z));
      chaoOn.alturaENormal!(x, z, s);
      const n = chaoOn.normal(x, z);
      expect(s.nx).toBeCloseTo(n.x, 15); expect(s.ny).toBeCloseTo(n.y, 15); expect(s.nz).toBeCloseTo(n.z, 15);
    }
    expect(ingremes).toBeGreaterThan(20);
    expect(piorOn).toBeLessThan(1e-6);
    expect(piorOff).toBeGreaterThan(1e-3); // o teste enxerga o desvio de hoje
  });

  it('o toggle chega ao chão só ligado, e a altura não muda', () => {
    expect(gradeLigada.normalExata).toBe(true);
    expect(compilarEstadio('bb10', { ...dados, tuning: { ...dados.tuning, 'fisica.normalGradienteExato': 0.4 } }).normalExata).toBeUndefined();
    for (const [x, z] of pontos().slice(0, 50)) expect(chaoOn.altura(x, z)).toBe(chaoOff.altura(x, z));
  });
});
