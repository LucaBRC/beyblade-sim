// claude---(f2b-macio)
// Contato macio (soft step do Box2D v3.1, b2MakeSoft): o passo bate com o oscilador amortecido, o caso
// rígido recupera o Gauss-Seidel atual, a forma CFM do bloco é a mesma conta, e os materiais caem no lado
// certo (borracha macia; zamak e ABS rígidos). Números de E e ν: ver docs/.../2026-10-02-f2b-contato-macio-design.md.
import { describe, it, expect } from 'vitest';
import {
  RIGIDO, TETO_OMEGA_H, passoMacio, passoMacioHertz, impulsoNormalMacio, alvoMacio, cfmMacio,
  moduloEfetivo, rigidezHertz, rigidezPuncao, penetracaoImpacto, rigidezImpacto, macioDoContato, ehMacio,
} from '../../src/sim/macio.ts';
import type { Macio } from '../../src/sim/macio.ts';

const G = 9.81;
const BORRACHA = { E: 5.52e6, nu: 0.5 }; // shore A 70 (Gent 1958)
const ABS = { E: 2.3e9, nu: 0.37 };
const ZAMAK = { E: 96e9, nu: 0.27 };

interface Estado { x: number; v: number; jn: number }

/** Um tick de um corpo de massa m sobre um plano (x = penetração, v para cima), com o soft step. */
function tick(s: Estado, m: number, mac: Macio, h: number, passadas: number, quente: boolean): void {
  s.v -= G * h;
  let jn = 0;
  if (quente) { jn = s.jn; s.v += jn / m; }
  const alvo = alvoMacio(s.x, mac, Infinity);
  for (let i = 0; i < passadas; i++) {
    const novo = impulsoNormalMacio(jn, m, s.v, alvo, mac);
    s.v += (novo - jn) / m;
    jn = novo;
  }
  s.jn = jn;
  s.x -= h * s.v;
}

/** ζ pelo decremento logarítmico entre os dois primeiros máximos de x − x_eq. */
function zetaMedido(m: number, mac: Macio, h: number, xEq: number, passos: number): { zeta: number; periodo: number } {
  const s: Estado = { x: 1.1 * xEq, v: 0, jn: 0 };
  const picos: { t: number; a: number }[] = [{ t: 0, a: 0.1 * xEq }];
  let antes = s.x - xEq, agora = antes;
  for (let n = 1; n < passos && picos.length < 2; n++) {
    tick(s, m, mac, h, 1, false);
    const depois = s.x - xEq;
    if (n > 2 && agora > antes && agora >= depois && agora > 0) picos.push({ t: (n - 1) * h, a: agora });
    antes = agora; agora = depois;
  }
  const L = Math.log(picos[0]!.a / picos[1]!.a);
  return { zeta: L / Math.sqrt(4 * Math.PI * Math.PI + L * L), periodo: picos[1]!.t - picos[0]!.t };
}

/** ζ efetivo exato do mapa discreto (autovalores da matriz do passo em (v, x)). */
function zetaDiscreto(mac: Macio, h: number): number {
  const ms = mac.escalaMassa, br = mac.taxaBias;
  const a = 1 - ms, b = ms * br, c = -h * (1 - ms), d = 1 - h * ms * br;
  const tr = a + d, det = a * d - b * c;
  const rho = Math.sqrt(det), theta = Math.acos(tr / (2 * rho));
  const re = Math.log(rho);
  return -re / Math.hypot(re, theta);
}

describe('soft step (b2MakeSoft)', () => {
  it('fórmulas de b2MakeSoft: a1 = 2ζ + hω, a2 = hω·a1, a3 = 1/(1 + a2)', () => {
    const w = 900, z = 0.4, h = 1 / 2000;
    const a1 = 2 * z + h * w, a2 = h * w * a1, a3 = 1 / (1 + a2);
    expect(passoMacio(w, z, h)).toEqual({ taxaBias: w / a1, escalaMassa: a2 * a3, escalaImpulso: a3 });
    expect(passoMacioHertz(w / (2 * Math.PI), z, h).taxaBias).toBeCloseTo(w / a1, 9);
    expect(passoMacio(0, z, h)).toEqual(RIGIDO); // hertz == 0 no Box2D: rígido sem bias
  });

  // claude---(f2b-ligar) caso fixo contra o b2MakeSoft do Box2D v3.1.1 (src/solver.h), números conferidos à parte
  it('b2MakeSoft com ω = 2π·30, ζ = 0,7, h = 1/2000: a1 = 1,4942478; a2 = 0,1408295; a3 = 0,8765551', () => {
    const w = 2 * Math.PI * 30, m = passoMacio(w, 0.7, 1 / 2000);
    expect(w / m.taxaBias).toBeCloseTo(1.4942478, 6);
    expect(m.escalaMassa / m.escalaImpulso).toBeCloseTo(0.1408295, 6);
    expect(m.escalaImpulso).toBeCloseTo(0.8765551, 6);
  });

  it('penetração de equilíbrio = m·g/k (1 e 4 passadas, com e sem warm start)', () => {
    const m = 0.04, k = 2.5e4, h = 1 / 2000, w = Math.sqrt(k / m);
    const mac = passoMacio(w, 0.5, h);
    for (const [passadas, quente] of [[1, false], [4, false], [1, true], [4, true]] as const) {
      const s: Estado = { x: 0, v: 0, jn: 0 };
      for (let n = 0; n < 4000; n++) tick(s, m, mac, h, passadas, quente);
      expect(Math.abs(s.x - (m * G) / k) / ((m * G) / k)).toBeLessThan(1e-9);
      expect(Math.abs(s.jn - m * G * h) / (m * G * h)).toBeLessThan(1e-9);
    }
  });

  it('com hω pequeno (h = 10 µs, ω = 200 rad/s, hω = 0,002), ζ e o período batem com o oscilador ±2%', () => {
    // o soft step é Euler implícito: põe amortecimento numérico ~hω/2; aqui ele é 1% de ζ = 0,1
    const m = 0.04, w = 200, h = 1e-5;
    for (const z of [0.1, 0.3, 0.6]) {
      const r = zetaMedido(m, passoMacio(w, z, h), h, G / (w * w), 20000);
      expect(Math.abs(r.zeta - z) / z).toBeLessThan(0.02);
      const Td = (2 * Math.PI) / (w * Math.sqrt(1 - z * z));
      expect(Math.abs(r.periodo - Td) / Td).toBeLessThan(0.02);
    }
  });

  it('previsão: no h de produção (1/2000) a borracha sai mais amortecida (ζ_ef ≈ ζ + hω/2)', () => {
    const h = 1 / 2000, m = 0.02, Ee = moduloEfetivo(BORRACHA, ABS);
    const w = Math.sqrt(rigidezImpacto(m, 1, Ee, 0.01) / m), xEq = G / (w * w);
    const mac = passoMacio(w, 0.3, h), ms = mac.escalaMassa, br = mac.taxaBias;
    // a matriz do passo (em v e x − x_eq) confere com a simulação: o ζ do mapa discreto é o do contato
    const s: Estado = { x: 1.1 * xEq, v: 0, jn: 0 };
    let vv = 0, xx = 0.1 * xEq;
    for (let n = 0; n < 60; n++) {
      tick(s, m, mac, h, 4, true);
      const v1 = (1 - ms) * vv + ms * br * xx;
      xx -= h * v1; vv = v1;
      expect(Math.abs(s.x - xEq - xx) / xEq).toBeLessThan(1e-9);
    }
    const exato = zetaDiscreto(mac, h);
    expect(exato).toBeGreaterThan(0.3 + 0.5 * h * w * 0.6);
    expect(exato).toBeLessThan(0.3 + 0.5 * h * w * 1.4);
  });

  it('RIGIDO dá bit a bit o Gauss-Seidel atual: max(0, jn + mn·(alvo − vn))', () => {
    let semente = 7;
    const r = () => ((semente = (semente * 16807) % 2147483647) / 2147483647) * 2 - 1;
    for (let i = 0; i < 1000; i++) {
      const jn = Math.abs(r()) * 0.01, mn = 0.01 + Math.abs(r()) * 0.05, vn = r() * 3, alvo = r() * 2;
      expect(impulsoNormalMacio(jn, mn, vn, alvo, RIGIDO)).toBe(Math.max(0, jn + mn * (alvo - vn)));
    }
  });

  it('f → ∞: escalaMassa → 1, escalaImpulso → 0, taxaBias → 1/h (alvo δ/h, não o β·δ/dt de hoje)', () => {
    const h = 1 / 2000, mac = passoMacio(1e15, 0.5, h); // o resto é 2ζ/(hω) = 2e-12
    expect(1 - mac.escalaMassa).toBeLessThan(1e-9);
    expect(mac.escalaImpulso).toBeLessThan(1e-9);
    expect(Math.abs(mac.taxaBias * h - 1)).toBeLessThan(1e-9);
  });

  it('forma CFM do bloco (K + γ) é a mesma conta do soft step num ponto só', () => {
    const mn = 0.02, mac = passoMacio(1100, 0.3, 1 / 2000), g = cfmMacio(mac, mn);
    for (const [jn, vn, alvo] of [[0, -1, 0.2], [0.003, -0.2, 0.1], [0.001, 0.4, 0.3]] as const) {
      const soft = impulsoNormalMacio(jn, mn, vn, alvo, mac);
      const cfm = Math.max(0, jn - (vn - alvo + g * jn) / (1 / mn + g));
      expect(Math.abs(soft - cfm)).toBeLessThan(1e-15);
    }
    expect(cfmMacio(RIGIDO, mn)).toBe(0);
  });
});

describe('rigidez por material', () => {
  it('E* combina (1 − ν²)/E dos dois; Hertz e punção plana', () => {
    expect(moduloEfetivo(BORRACHA, ZAMAK)).toBeCloseTo(BORRACHA.E / 0.75, -4);
    expect(rigidezHertz(1e7, 0.01, 4e-4)).toBeCloseTo((4 / 3) * 1e7 * 0.002, 6);
    expect(rigidezPuncao(1e7, 0.003)).toBeCloseTo(6e4, 6);
  });

  it('penetração no impacto = (15·m·v²/(16·E*·√R))^(2/5) (Johnson §11.4); k linear dá a mesma δ máxima', () => {
    for (const [m, v, Ee, R] of [[0.02, 1, 7.4e6, 0.01], [0.04, 3, 1.3e9, 0.005], [0.005, 0.3, 5e10, 0.02]] as const) {
      const d = penetracaoImpacto(m, v, Ee, R);
      expect(Math.abs(d / ((15 * m * v * v) / (16 * Ee * Math.sqrt(R))) ** 0.4 - 1)).toBeLessThan(1e-12);
      expect(Math.abs(v * Math.sqrt(m / rigidezImpacto(m, v, Ee, R)) / d - 1)).toBeLessThan(1e-12);
    }
  });

  it('borracha × ABS é macia; zamak × zamak, zamak × ABS e ABS × ABS ficam acima do teto (rígidos)', () => {
    const h = 1 / 2000, m = 0.02, v = 1, R = 0.01;
    const k = (a: typeof ABS, b: typeof ABS) => rigidezImpacto(m, v, moduloEfetivo(a, b), R);
    expect(ehMacio(k(BORRACHA, ABS), m, h)).toBe(true);
    expect(ehMacio(k(BORRACHA, ZAMAK), m, h)).toBe(true);
    for (const [a, b] of [[ZAMAK, ZAMAK], [ZAMAK, ABS], [ABS, ABS]] as const) expect(ehMacio(k(a, b), m, h)).toBe(false);
  });

  it('macioDoContato: sem rigidez = RIGIDO; ω acima do teto é grampeado em π/(2h) (Box2D world.c:768)', () => {
    const h = 1 / 2000;
    expect(macioDoContato(undefined, 0.3, 0.02, h)).toBe(RIGIDO);
    expect(macioDoContato(1e9, 0.3, 0.02, h)).toEqual(passoMacio(TETO_OMEGA_H / h, 0.3, h));
    expect(macioDoContato(2.5e4, 0.3, 0.02, h)).toEqual(passoMacio(Math.sqrt(2.5e4 / 0.02), 0.3, h));
  });

  it('o alvo macio é taxaBias·δ, com teto', () => {
    const mac = passoMacio(1000, 0.3, 1 / 2000);
    expect(alvoMacio(4e-4, mac, 1)).toBe(mac.taxaBias * 4e-4);
    expect(alvoMacio(1, mac, 1)).toBe(1);
  });
});
