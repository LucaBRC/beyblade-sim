// claude---(f2b-macio)
// Atrito de Coulomb no disco com massa efetiva anisotrópica: a projeção na métrica de K (Moreau 1988,
// dissipação máxima) nunca cria energia; a projeção radial de hoje cria, a partir da 2ª passada.
import { describe, it, expect } from 'vitest';
import { v, UP, add, sub, scale, dot, cross, baseTangente, norm } from '../../src/core/vec3.ts';
import type { Vec3 } from '../../src/core/vec3.ts';
import { normalize, fromAxisAngle } from '../../src/core/quat.ts';
import { criarCorpo, aplicarImpulso, energiaCinetica, inversaInercia, velocidadeNoPonto } from '../../src/sim/corpo.ts';
import type { Corpo } from '../../src/sim/corpo.ts';
import { atritoDisco, projetarDiscoK, acoplamentoTangente } from '../../src/sim/atrito-bloco.ts';
import { specTeste } from './apoio.ts';

let semente = 12345;
const sorteio = () => ((semente = (semente * 16807) % 2147483647) / 2147483647);
const entre = (a: number, b: number) => a + (b - a) * sorteio();

/** Cópia exata do trecho de Coulomb da passada de hoje (impulsos.ts): j* por componente, grampo radial. */
function radialAtual(j1: number, j2: number, vt1: number, vt2: number, m1: number, m2: number, limiteT: number): [number, number] {
  let a1 = j1 - m1 * vt1;
  let a2 = j2 - m2 * vt2;
  const modulo = Math.sqrt(a1 * a1 + a2 * a2);
  if (modulo > limiteT) {
    a1 *= limiteT / modulo;
    a2 *= limiteT / modulo;
  }
  return [a1, a2];
}

interface K2 { k11: number; k12: number; k22: number }
/** K simétrica positiva aleatória, condição até ~10⁴ */
function kAleatoria(): K2 {
  const l1 = 10 ** entre(0, 2), l2 = l1 * 10 ** entre(-2, 2), t = entre(0, Math.PI);
  const c = Math.cos(t), s = Math.sin(t);
  return { k11: l1 * c * c + l2 * s * s, k12: (l1 - l2) * c * s, k22: l1 * s * s + l2 * c * c };
}
/** ΔE exato de um impulso tangente Δ: vtᵀΔ + ½ΔᵀKΔ */
const dE = (K: K2, vt1: number, vt2: number, d1: number, d2: number) =>
  vt1 * d1 + vt2 * d2 + 0.5 * (K.k11 * d1 * d1 + 2 * K.k12 * d1 * d2 + K.k22 * d2 * d2);

/** j feito ponto do disco: |j| ≤ r (folga de arredondamento) e KKT: K(j − a) + λj = 0, λ ≥ 0 */
function conferirOtimo(K: K2, a1: number, a2: number, r: number, j: readonly [number, number]): void {
  const [j1, j2] = j, nj = Math.hypot(j1, j2);
  expect(nj).toBeLessThanOrEqual(r * (1 + 4e-16));
  const g1 = K.k11 * (j1 - a1) + K.k12 * (j2 - a2), g2 = K.k12 * (j1 - a1) + K.k22 * (j2 - a2);
  const ng = Math.hypot(g1, g2);
  expect(Math.abs(nj - r)).toBeLessThan(1e-12 * r);
  expect(Math.abs(g1 * j2 - g2 * j1)).toBeLessThan(1e-9 * ng * nj);
  expect(g1 * j1 + g2 * j2).toBeLessThanOrEqual(0);
}

describe('atrito no disco na métrica de K (Moreau)', () => {
  it('K isotrópico (k12 = 0, m1 = m2): bit a bit o grampo radial de hoje', () => {
    for (let i = 0; i < 2000; i++) {
      const m = entre(0.005, 0.05), r = entre(0, 0.01);
      const j1 = entre(-1, 1) * r * 0.7, j2 = entre(-1, 1) * r * 0.7, vt1 = entre(-3, 3), vt2 = entre(-3, 3);
      expect(atritoDisco(j1, j2, vt1, vt2, m, m, 0, r)).toEqual(radialAtual(j1, j2, vt1, vt2, m, m, r));
    }
  });

  it('bey em pé girando no plano (q em torno de y): m1 = m2 bit a bit, k12 só ruído; o grampo é o de hoje', () => {
    const [t1, t2] = baseTangente(UP), rA = v(0, -0.02, 0);
    let ruido = 0;
    for (let i = 0; i < 1000; i++) {
      const c = criarCorpo(specTeste());
      c.q = fromAxisAngle(UP, i * 0.0137);
      // massas como no preparar do impulsos.ts (só a, chão)
      const me = (d: Vec3) => 1 / (1 / c.spec.massa + dot(d, cross(inversaInercia(c, cross(rA, d)), rA)));
      const m1 = me(t1), m2 = me(t2), { k12 } = acoplamentoTangente(c, null, rA, rA, t1, t2);
      expect(m1).toBe(m2);
      if (k12 !== 0) ruido++;
      expect(Math.abs(k12) * m1).toBeLessThan(1e-14);
      const r = 0.002, j1 = 0.0004, j2 = -0.0011, vt1 = entre(-3, 3), vt2 = entre(-3, 3);
      expect(atritoDisco(j1, j2, vt1, vt2, m1, m2, k12, r)).toEqual(radialAtual(j1, j2, vt1, vt2, m1, m2, r));
    }
    expect(ruido).toBeGreaterThan(0); // o rotate(q) deixa k12 ≠ 0 em parte dos ângulos: o RUIDO_K12 é que segura
  });

  it('dentro do disco devolve j* exato; r = 0 devolve 0; vt = 0 com j no disco não muda', () => {
    expect(projetarDiscoK({ k11: 3, k12: 1, k22: 50 }, 0.1, -0.2, 1)).toEqual([0.1, -0.2]);
    expect(projetarDiscoK({ k11: 3, k12: 1, k22: 50 }, 5, 2, 0)).toEqual([0, 0]);
    expect(atritoDisco(0.3, 0.1, 0, 0, 0.2, 0.01, 0.7, 1)).toEqual([0.3, 0.1]);
  });

  it('10⁴ casos anisotrópicos: no disco, ótimo (KKT) e ΔE ≤ 0; a projeção radial cria energia em algum', () => {
    semente = 2026;
    let piorRadial = 0, falhasRadial = 0;
    let caso: unknown = null;
    for (let i = 0; i < 10000; i++) {
      const K = kAleatoria(), r = entre(0.01, 1);
      const ang = entre(0, 2 * Math.PI), raio = r * Math.sqrt(sorteio());
      const j1 = raio * Math.cos(ang), j2 = raio * Math.sin(ang); // j anterior, não nulo e no disco
      const vt1 = entre(-50, 50), vt2 = entre(-50, 50);
      const m1 = 1 / K.k11, m2 = 1 / K.k22;
      const novo = atritoDisco(j1, j2, vt1, vt2, m1, m2, K.k12, r);
      const det = K.k11 * K.k22 - K.k12 * K.k12;
      const a1 = j1 - (K.k22 * vt1 - K.k12 * vt2) / det, a2 = j2 - (K.k11 * vt2 - K.k12 * vt1) / det;
      if (a1 * a1 + a2 * a2 > r * r) conferirOtimo(K, a1, a2, r, novo);
      const escala = 0.5 * (vt1 * vt1 + vt2 * vt2) / Math.max(K.k11, K.k22);
      expect(dE(K, vt1, vt2, novo[0] - j1, novo[1] - j2)).toBeLessThanOrEqual(1e-12 * escala);
      const rad = radialAtual(j1, j2, vt1, vt2, m1, m2, r);
      const eRad = dE(K, vt1, vt2, rad[0] - j1, rad[1] - j2);
      if (eRad > 1e-9 * escala) {
        falhasRadial++;
        if (eRad / escala > piorRadial) { piorRadial = eRad / escala; caso = { K, j: [j1, j2], vt: [vt1, vt2], r, dE: eRad }; }
      }
    }
    console.log(`projeção radial criou energia em ${falhasRadial}/10000; pior caso (ΔE/escala = ${piorRadial.toPrecision(3)}):`, JSON.stringify(caso));
    expect(falhasRadial).toBeGreaterThan(0);
  });

  it('o caso à mão: K = diag(1, 100), j = (0, 1) na borda, j* = (10, 1): radial cria 31,1; Moreau dissipa', () => {
    const K = { k11: 1, k12: 0, k22: 100 }, vt1 = -10, vt2 = 0; // j* = j − K⁻¹vt = (10, 1)
    const rad = radialAtual(0, 1, vt1, vt2, 1, 0.01, 1);
    expect(dE(K, vt1, vt2, rad[0], rad[1] - 1)).toBeCloseTo(31.09, 1);
    const mor = atritoDisco(0, 1, vt1, vt2, 1, 0.01, 0, 1);
    expect(dE(K, vt1, vt2, mor[0], mor[1] - 1)).toBeLessThan(0);
    conferirOtimo(K, 10, 1, 1, mor);
  });
});

describe('com corpos de verdade (aplicarImpulso + energiaCinetica)', () => {
  function corpoAleatorio(): Corpo {
    const c = criarCorpo(specTeste({ I1: entre(3e-6, 9e-6), I3: entre(6e-6, 2e-5), massa: entre(0.02, 0.06) }));
    c.q = normalize({ x: entre(-1, 1), y: entre(-1, 1), z: entre(-1, 1), w: entre(-1, 1) });
    c.p = v(entre(-0.03, 0.03), entre(-0.03, 0.03), entre(-0.03, 0.03));
    c.v = v(entre(-2, 2), entre(-2, 2), entre(-2, 2));
    c.L = v(entre(-0.01, 0.01), entre(-0.01, 0.01), entre(-0.01, 0.01));
    return c;
  }
  const vRel = (a: Corpo, b: Corpo, ponto: Vec3) => sub(velocidadeNoPonto(a, sub(ponto, a.p)), velocidadeNoPonto(b, sub(ponto, b.p)));
  const aplicar = (a: Corpo, b: Corpo, ponto: Vec3, J: Vec3) => { aplicarImpulso(a, sub(ponto, a.p), J); aplicarImpulso(b, sub(ponto, b.p), scale(J, -1)); };

  it('K de acoplamentoTangente bate com a resposta medida, e ΔE real ≤ 0 em 500 pares', () => {
    semente = 99;
    let criouRadial = 0;
    for (let i = 0; i < 500; i++) {
      const a = corpoAleatorio(), b = corpoAleatorio();
      const ponto = v(entre(-0.03, 0.03), entre(-0.03, 0.03), entre(-0.03, 0.03));
      const n = norm(v(entre(-1, 1), entre(-1, 1), entre(-1, 1)));
      const [t1, t2] = baseTangente(n);
      const rA = sub(ponto, a.p), rB = sub(ponto, b.p);
      const K = acoplamentoTangente(a, b, rA, rB, t1, t2);
      // resposta medida a um impulso unitário em t1 (linear: exata até o arredondamento)
      const v0 = vRel(a, b, ponto);
      aplicar(a, b, ponto, t1);
      const dv = sub(vRel(a, b, ponto), v0);
      aplicar(a, b, ponto, scale(t1, -1));
      expect(Math.abs(dot(dv, t1) - K.k11) / K.k11).toBeLessThan(1e-9);
      expect(Math.abs(dot(dv, t2) - K.k12) / K.k11).toBeLessThan(1e-9);
      // impulso anterior no disco já aplicado; agora a passada de atrito
      const r = entre(0.001, 0.05), j1 = entre(-0.7, 0.7) * r, j2 = entre(-0.7, 0.7) * r;
      aplicar(a, b, ponto, add(scale(t1, j1), scale(t2, j2)));
      const E0 = energiaCinetica(a) + energiaCinetica(b);
      const vc = vRel(a, b, ponto);
      const [n1, n2] = atritoDisco(j1, j2, dot(vc, t1), dot(vc, t2), 1 / K.k11, 1 / K.k22, K.k12, r);
      const [q1, q2] = radialAtual(j1, j2, dot(vc, t1), dot(vc, t2), 1 / K.k11, 1 / K.k22, r);
      const d1 = q1 - j1, d2 = q2 - j2; // ΔE da radial pelo modelo quadrático (o mesmo que o ΔE real confere abaixo)
      if (dot(vc, t1) * d1 + dot(vc, t2) * d2 + 0.5 * (K.k11 * d1 * d1 + 2 * K.k12 * d1 * d2 + K.k22 * d2 * d2) > 1e-12 * E0) criouRadial++;
      aplicar(a, b, ponto, add(scale(t1, n1 - j1), scale(t2, n2 - j2)));
      const E1 = energiaCinetica(a) + energiaCinetica(b);
      expect(E1 - E0).toBeLessThanOrEqual(1e-12 * E0);
      expect(dot(cross(t1, t2), n)).toBeCloseTo(1, 12);
    }
    console.log(`corpos de verdade: a projeção radial de hoje criaria energia em ${criouRadial}/500`);
  });
});
