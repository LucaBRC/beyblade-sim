// claude---(disco-chao)
// Apoio dos testes do disco contra o chão de verdade: o modelo de antes congelado (oráculo do plano),
// chãos analíticos (crista em cosseno reta e em anel, vinco entre dois anéis lineares), o corpo posto com
// um eixo e um centro de disco dados e a referência densa por força bruta (independente da busca do sim).

import { v, add, sub, scale, dot, len, cross, norm } from '../../src/core/vec3.ts';
import type { Vec3 } from '../../src/core/vec3.ts';
import { fromTo, fromAxisAngle, mul } from '../../src/core/quat.ts';
import type { Chao } from '../../src/sim/chao.ts';
import { criarCorpo, eixo } from '../../src/sim/corpo.ts';
import type { Corpo } from '../../src/sim/corpo.ts';
import type { ContatoPonta } from '../../src/sim/tips/tipo.ts';
import { GIRO_PURO } from '../../src/sim/contensou.ts';
import { GRAVIDADE } from '../../src/sim/mundo.ts'; // claude---(ponta-johnson)
import { specTeste } from './apoio.ts';

/** O disco.contato de antes da trilha disco-chao (normal e altura no centro, plano tangente dali). */
export function discoAntigo(c: Corpo, chao: Chao): ContatoPonta | null {
  const { raio: a, raioGiro, rigidezInclinacao } = c.spec.ponta;
  const u = eixo(c);
  const centro = sub(c.p, scale(u, c.spec.l));
  const n = chao.normal(centro.x, centro.z);
  const lateral = sub(n, scale(u, dot(n, u)));
  const s = len(lateral);
  const paraBorda = s > 1e-12 ? scale(lateral, -a / s) : scale(lateral, 0);
  const noChao = v(centro.x, chao.altura(centro.x, centro.z), centro.z);
  const profundidade = -dot(sub(add(centro, paraBorda), noChao), n);
  if (profundidade <= 0) return null;
  // claude---(ponta-johnson) a mesma lei de apoio do disco.ts de agora (o teste confere a busca do fundo, não a mistura)
  const t = Math.min(1, (rigidezInclinacao * s) / (c.spec.massa * GRAVIDADE * a));
  const raioContato = a * (1 - t) + (raioGiro / GIRO_PURO.uniforme) * t;
  return { ponto: add(centro, scale(paraBorda, t)), normal: n, profundidade, raioGiro: GIRO_PURO.uniforme * raioContato, raioContato, pressao: 'uniforme' };
}

/** Bey de teste com ponta plana (a = 2,775 mm, como a RF), eixo u e o centro do disco da ponta em `centro`. */
export function corpoDisco(u: Vec3, centro: Vec3, giro = 0): Corpo {
  const c = criarCorpo(specTeste({ ponta: { forma: 'flat', raio: 0.002775, raioGiro: 0.00026 } }));
  const un = norm(u);
  // giro em torno do próprio eixo (não pode mudar nada: a busca não usa o quadro do corpo)
  c.q = mul(fromTo(v(0, 1, 0), un), fromAxisAngle(v(0, 1, 0), giro));
  c.p = add(centro, scale(eixo(c), c.spec.l));
  return c;
}

/** Eixo inclinado `incl` rad da vertical, para o azimute `az` (rad, a partir de +x para +z). */
export const eixoInclinado = (incl: number, az: number): Vec3 =>
  v(Math.sin(incl) * Math.cos(az), Math.cos(incl), Math.sin(incl) * Math.sin(az));

const A = 0.00212, L = 0.006; // crista do BB-10: 2,12 mm de altura, 6 mm de base

/** Cosseno elevado h(d) e sua derivada, d = distância assinada ao topo da crista. */
function crista(d: number): [number, number] {
  if (Math.abs(d) >= L / 2) return [0, 0];
  const k = (2 * Math.PI) / L;
  return [(A * (1 + Math.cos(k * d))) / 2, (-A * k * Math.sin(k * d)) / 2];
}

const chaoDe = (h: (x: number, z: number) => number, g: (x: number, z: number) => [number, number]): Chao => ({
  altura: h,
  normal: (x, z) => { const [gx, gz] = g(x, z); return norm(v(-gx, 1, -gz)); },
});

/** Crista reta ao longo de z, com o topo em x = x0. */
export const cristaReta = (x0 = 0): Chao => chaoDe((x) => crista(x - x0)[0], (x) => [crista(x - x0)[1], 0]);

/** Crista em anel de raio R em torno da origem (a Tornado Ridge, R = 125 mm). */
export function cristaAnel(R = 0.125): Chao {
  const r = (x: number, z: number) => Math.hypot(x, z) || 1e-12;
  return chaoDe((x, z) => crista(r(x, z) - R)[0], (x, z) => {
    const d = crista(r(x, z) - R)[1];
    return [(d * x) / r(x, z), (d * z) / r(x, z)];
  });
}

/** Dois anéis lineares (cones) que se encontram em r0: inclinação s1 dentro e s2 fora (vinco côncavo se s2 > s1). */
export function vinco(r0 = 0.1, s1 = 0.15, s2 = 0.35): Chao {
  const r = (x: number, z: number) => Math.hypot(x, z) || 1e-12;
  const s = (x: number, z: number) => (r(x, z) < r0 ? s1 : s2);
  return chaoDe((x, z) => s(x, z) * (r(x, z) - r0), (x, z) => [(s(x, z) * x) / r(x, z), (s(x, z) * z) / r(x, z)]);
}

/**
 * Referência densa: o máximo de (h − y)·n_y no disco (centro, eixo u, raio a), por força bruta: grade polar
 * (120 anéis, até 720 ângulos), 8192 ângulos na borda e, em volta do melhor de cada um, uma grade local fina.
 */
export function referenciaDensa(chao: Chao, centro: Vec3, u: Vec3, a: number): number {
  const un = norm(u);
  const e1 = norm(cross(un, Math.abs(un.z) < 0.9 ? v(0, 0, 1) : v(1, 0, 0))), e2 = cross(un, e1);
  const prof = (p: number, q: number): number => {
    const r = Math.hypot(p, q);
    const k = r > a ? a / r : 1;
    const P = add(centro, add(scale(e1, p * k), scale(e2, q * k)));
    return (chao.altura(P.x, P.z) - P.y) * chao.normal(P.x, P.z).y;
  };
  let face = { d: -Infinity, p: 0, q: 0 };
  for (let i = 0; i <= 120; i++) {
    const rho = (a * i) / 120, nt = Math.max(1, Math.ceil((720 * i) / 120));
    for (let j = 0; j < nt; j++) {
      const th = (2 * Math.PI * j) / nt, p = rho * Math.cos(th), q = rho * Math.sin(th), d = prof(p, q);
      if (d > face.d) face = { d, p, q };
    }
  }
  const h = (4 * a) / 120;
  for (let i = -60; i <= 60; i++) for (let j = -60; j <= 60; j++) {
    const p = face.p + (h * i) / 60, q = face.q + (h * j) / 60, d = prof(p, q);
    if (d > face.d) face = { d, p, q };
  }
  let borda = { d: -Infinity, th: 0 };
  for (let j = 0; j < 8192; j++) {
    const th = (2 * Math.PI * j) / 8192, d = prof(a * Math.cos(th), a * Math.sin(th));
    if (d > borda.d) borda = { d, th };
  }
  const th0 = borda.th, dth = (2 * Math.PI) / 8192;
  for (let j = -400; j <= 400; j++) {
    const th = th0 + (dth * j) / 200, d = prof(a * Math.cos(th), a * Math.sin(th));
    if (d > borda.d) borda = { d, th };
  }
  return Math.max(face.d, borda.d);
}

// claude---(disco-chao) rodada 2: chãos esféricos analíticos (altura e normal em forma fechada)
/** Tigela esférica de raio R (côncava, fundo na origem): h = R − √(R² − r²), normal para o centro da esfera. */
export function tigela(R = 0.1): Chao {
  const c = (x: number, z: number) => Math.sqrt(R * R - x * x - z * z);
  return { altura: (x, z) => R - c(x, z), normal: (x, z) => v(-x / R, c(x, z) / R, -z / R) };
}

/** Domo esférico de raio R (convexo, topo na origem): h = √(R² − r²) − R, normal para fora. */
export function domo(R = 0.1): Chao {
  const c = (x: number, z: number) => Math.sqrt(R * R - x * x - z * z);
  return { altura: (x, z) => c(x, z) - R, normal: (x, z) => v(x / R, c(x, z) / R, z / R) };
}
