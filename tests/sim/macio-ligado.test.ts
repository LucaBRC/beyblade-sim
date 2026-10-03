// claude---(f2b-ligar)
// Contato macio ligado no laço (spec F2b §5): o ponto com `macio` penetrando usa o soft step (equilíbrio em
// m·g/k), o alvo tem teto de 3 m/s, o especulativo de par macio é rígido com alvo s/h e o quique vira o salto feito
// depois das passadas (restituir.ts), o bloco soma γ na diagonal (o ponto fixo das passadas macias) e a correção na
// posição pula o macio.
import { describe, it, expect } from 'vitest';
import { v, add, scale, dot, sub, UP } from '../../src/core/vec3.ts';
import { criarCorpo, velocidadeNoPonto } from '../../src/sim/corpo.ts';
import type { Corpo } from '../../src/sim/corpo.ts';
import { DT, GRAVIDADE } from '../../src/sim/mundo.ts';
import { resolverContatos, corrigirPosicoes, passadaNormal } from '../../src/sim/impulsos.ts';
import type { Aquecimento, ContatoImpulso, Preparado } from '../../src/sim/impulsos.ts';
import { preparar } from '../../src/sim/preparar.ts';
import { resolverBloco } from '../../src/sim/bloco.ts';
import { RIGIDO, cfmMacio, moduloEfetivo } from '../../src/sim/macio.ts';
import { molaDe, TETO_MACIO } from '../../src/sim/macio-par.ts';
import { specTeste } from './apoio.ts';

const macio = { moduloEfetivo: moduloEfetivo({ E: 6.5e6, nu: 0.495 }, { E: 2.95e9, nu: 0.385 }), raio: 0.0065, massa: 0.0125, velocidade: 1.25 };
const E = 0.25;

function corpoEmPe(): Corpo {
  const c = criarCorpo(specTeste());
  c.p = v(0, c.spec.l, 0);
  c.ativo = true;
  return c;
}

/** contato com o chão logo abaixo do centro de massa (desvio dx), normal para cima */
function noChao(c: Corpo, profundidade: number, extra: Partial<ContatoImpulso> = {}, dx = 0): ContatoImpulso {
  return { a: c, b: null, ponto: add(c.p, v(dx, -c.spec.l, 0)), normal: UP, profundidade, atrito: 0, restituicao: E, raioGiro: 0, ...extra };
}

describe('contato macio no laço', () => {
  it('apoiado no chão, a penetração de equilíbrio é m·g/k (1e-6)', () => {
    const c = corpoEmPe();
    let delta = 0;
    for (let t = 0; t < 4000; t++) {
      c.v = v(c.v.x, c.v.y - GRAVIDADE * DT, c.v.z);
      resolverContatos([noChao(c, delta, { macio })], DT);
      delta -= c.v.y * DT;
    }
    const k = molaDe(macio, DT)!.rigidez;
    expect(Math.abs(delta / ((c.spec.massa * GRAVIDADE) / k) - 1)).toBeLessThan(1e-6);
  });

  it('penetrando fundo: soft step ativo e alvo no teto de 3 m/s; sem macio, o preparar de antes', () => {
    const c = corpoEmPe();
    const p = preparar(noChao(c, 0.2, { macio }), DT); // claude---(f2b-ligar) com ζ = 10, taxaBias ≈ 37/s: 0,2 m passa do teto
    expect(p.mac).not.toBe(RIGIDO);
    expect(p.alvo).toBe(TETO_MACIO);
    const r = preparar(noChao(c, 0.05), DT);
    expect(r.mac).toBe(RIGIDO);
    expect(r.alvo).toBe(1);
  });

  it('especulativo de par macio vindo rápido: segura com alvo s/h (sem o atalho de quique) e sai com o salto e·v', () => {
    const c = corpoEmPe();
    c.v = v(0, -1, 0);
    const k = noChao(c, -0.0001, { macio, parMacio: true });
    const p = preparar(k, DT);
    expect(p.mac).toBe(RIGIDO);
    expect(p.alvo).toBe(-0.0001 / DT);
    expect(p.salto).toBeCloseTo(E * 1, 12);
    expect(resolverContatos([k], DT)[0]).toBeGreaterThan(0);
    expect(Math.abs(c.v.y - E)).toBeLessThan(1e-12);
    // sem par macio, o atalho de quique de antes: o alvo já é o quique, e não há salto depois
    const r = preparar(noChao(corpoEmPe(), -0.0001), DT);
    expect(r.salto).toBe(0);
  });

  it('warm start num especulativo de par macio: o fim guarda o impulso total, com o salto', () => {
    const c = corpoEmPe();
    c.v = v(0, -1, 0);
    const fim: Aquecimento[] = [];
    const jn = resolverContatos([noChao(c, -0.0001, { macio, parMacio: true })], DT, { inicio: [{ jn: 0.001, jt: v(0, 0, 0) }], fim });
    expect(fim[0]!.jn).toBe(jn[0]);
    expect(Math.abs(c.v.y - E)).toBeLessThan(1e-12);
  });

  it('no bloco, o ponto macio sai no ponto fixo das passadas macias (γ na diagonal); o rígido, com w = 0', () => {
    const fazer = (): Preparado[] => {
      const c = corpoEmPe();
      c.v = v(0, -0.5, 0);
      return [preparar(noChao(c, 0.0003, { macio }, -0.01), DT), preparar(noChao(c, 0.0002, {}, 0.01), DT)];
    };
    const vn = (p: Preparado) => dot(velocidadeNoPonto(p.k.a, sub(p.k.ponto, p.k.a.p)), p.k.normal);
    const ps = fazer();
    expect(resolverBloco(ps)).toBe(true);
    const [m, r] = ps as [Preparado, Preparado];
    expect(m.jn).toBeGreaterThan(0);
    expect(r.jn).toBeGreaterThan(0);
    expect(Math.abs(vn(m) - m.alvo + cfmMacio(m.mac, m.mn) * m.jn)).toBeLessThan(1e-12);
    expect(Math.abs(vn(r) - r.alvo)).toBeLessThan(1e-12);
    // as passadas normais (Gauss-Seidel macio) convergem para o mesmo ponto
    const gs = fazer();
    for (let i = 0; i < 2000; i++) for (const p of gs) passadaNormal(p);
    expect(Math.abs(gs[0]!.jn / m.jn - 1)).toBeLessThan(1e-9);
    expect(Math.abs(gs[1]!.jn / r.jn - 1)).toBeLessThan(1e-9);
  });

  it('a correção na posição pula o ponto macio', () => {
    const c = corpoEmPe(), p0 = c.p;
    corrigirPosicoes([noChao(c, 0.001, { macio, correcaoNaPosicao: true })]);
    expect(c.p).toBe(p0);
    corrigirPosicoes([noChao(c, 0.001, { correcaoNaPosicao: true })]);
    expect(c.p.y).toBeGreaterThan(p0.y);
    expect(scale(c.p, 1).x).toBe(0);
  });
});
