// claude---(ray-striker)
// Ponta composta da CS (src/sim/tips/composta.ts, toggle fisica.pontaCsComposta): o ápice (esfera R) e o anel de borracha (círculo de raio r, a `folga` h
// acima do fundo). Um contato por corpo, o mais fundo (empate: o ápice). O anel só toca acima de θc: r·senθ = R(1 − cosθ) + h·cosθ (~12,7° com
// 2,73 / 0,6 / 0,75 mm). Sem estado: nada novo no Corpo nem no hash. Aceite do Crítico: A2 (chão local), A3 (θ ≈ 0 sem NaN).
import { describe, it, expect } from 'vitest';
import { v, add, scale } from '../../src/core/vec3.ts';
import { fromAxisAngle, rotate } from '../../src/core/quat.ts';
import { criarChaoPlano, criarChaoInclinado } from '../../src/sim/chao.ts';
import type { Chao } from '../../src/sim/chao.ts';
import { criarCorpo } from '../../src/sim/corpo.ts';
import type { Corpo } from '../../src/sim/corpo.ts';
import { MODELOS } from '../../src/sim/tips/index.ts';
import type { PontaSpec } from '../../src/sim/bey-spec.ts';
import { contatoDaPonta } from '../../src/sim/contato-chao.ts';
import { specTeste } from './apoio.ts';

const grau = Math.PI / 180;
const R = 0.00075, ANEL = { raio: 0.00273, folga: 0.0006, atrito: 0.8, raioGiro: 0.00026, correcaoMaxima: 0.05 };
const APICE = { forma: 'afiada' as const, raio: R, atrito: 0.275, raioGiro: 0.00001 };
const comAnel = (): Partial<PontaSpec> => ({ ...APICE, anel: ANEL });

/** θc analítico (rad) por bisseção: r·senθ − R(1 − cosθ) − h·cosθ = 0, crescente entre 0 e 40° */
function anguloCritico(): number {
  const f = (t: number) => ANEL.raio * Math.sin(t) - R * (1 - Math.cos(t)) - ANEL.folga * Math.cos(t);
  let lo = 0, hi = 40 * grau;
  for (let i = 0; i < 80; i++) { const m = (lo + hi) / 2; if (f(m) < 0) lo = m; else hi = m; }
  return (lo + hi) / 2;
}

/** corpo inclinado `inc` (rad) em torno de z, com a esfera do ápice penetrando `pen` m no chão */
function assentado(chao: Chao, inc: number, pen: number, ponta: Partial<PontaSpec>): Corpo {
  const c = criarCorpo(specTeste({ ponta }));
  c.q = fromAxisAngle(v(0, 0, 1), inc);
  c.p = v(0, c.spec.l, 0);
  for (let i = 0; i < 4; i++) {
    const centro = add(c.p, rotate(c.q, v(0, -c.spec.l + R, 0)));
    const n = chao.normal(centro.x, centro.z);
    const alvo = chao.altura(centro.x, centro.z) + (R - pen) / n.y;
    c.p = add(c.p, scale(v(0, 1, 0), alvo - centro.y));
  }
  return c;
}

describe('ponta composta: geometria do toque', () => {
  it('em pé só o ápice toca: igual ao contato da bola sem anel (e sem atrito próprio)', () => {
    const chao = criarChaoPlano();
    const a = MODELOS.afiada.contato(assentado(chao, 0, 0.0001, comAnel()), chao)!;
    const b = MODELOS.afiada.contato(assentado(chao, 0, 0.0001, APICE), chao)!;
    expect(a).toEqual(b);
    expect(a.atrito).toBeUndefined();
  });

  it('o anel passa a tocar em θc (a fórmula, ±0,1°) e antes disso o contato é o do ápice', () => {
    const chao = criarChaoPlano();
    const teta = anguloCritico();
    expect(teta / grau).toBeGreaterThan(12.5);
    expect(teta / grau).toBeLessThan(12.9);
    let primeiro = NaN;
    for (let g = 5; g <= 20; g += 0.01) {
      const k = MODELOS.afiada.contato(assentado(chao, g * grau, 0.0001, comAnel()), chao)!;
      if (k.atrito !== undefined) { primeiro = g; break; }
    }
    expect(Math.abs(primeiro - teta / grau)).toBeLessThan(0.1);
  });

  it('acima de θc o contato é o anel: ponto a ~r do eixo, normal do chão, atrito e raioGiro do anel, pressão uniforme', () => {
    const chao = criarChaoPlano();
    const c = assentado(chao, 16 * grau, 0.0001, comAnel());
    const k = MODELOS.afiada.contato(c, chao)!;
    expect(k.atrito).toBe(ANEL.atrito);
    expect(k.raioGiro).toBe(ANEL.raioGiro);
    expect(k.pressao).toBe('uniforme');
    expect(k.normal).toEqual(chao.normal(0, 0));
    expect(k.profundidade).toBeGreaterThan(0.0001);
    const fundo = add(c.p, rotate(c.q, v(0, -c.spec.l, 0)));
    const dx = k.ponto.x - fundo.x, dy = k.ponto.y - fundo.y, dz = k.ponto.z - fundo.z;
    expect(Math.hypot(dx, dy, dz)).toBeGreaterThan(0.0025); // o ponto do anel fica a ~2,7 mm do fundo da ponta
    expect(Math.hypot(dx, dy, dz)).toBeLessThan(0.0030);
  });

  it('o anel leva o teto de correção de penetração dele (0,05 m/s: com 1 m/s a Baumgarte devolvia energia); o ápice não', () => {
    const chao = criarChaoPlano();
    const anel = assentado(chao, 16 * grau, 0.0001, comAnel()), apice = assentado(chao, 3 * grau, 0.0001, comAnel());
    expect(MODELOS.afiada.contato(anel, chao)!.correcaoMaxima).toBe(ANEL.correcaoMaxima);
    expect(MODELOS.afiada.contato(apice, chao)!.correcaoMaxima).toBeUndefined();
    expect(contatoDaPonta(anel, chao)!.correcaoMaxima).toBe(ANEL.correcaoMaxima);
    expect(contatoDaPonta(apice, chao)!.correcaoMaxima).toBeUndefined(); // o specTeste não tem correcaoChao: o de sempre
  });

  it('o chão do anel é o plano local do ápice: um degrau de relevo a 1,5 mm dele não vira a normal (nem os 2+ mm de penetração) do anel', () => {
    // o BB-10 tem relevo de milímetros (cristas): a normal e a altura da grade a 2,7 mm do ápice davam um anel a 57° que o solver não via fechar
    const plano = criarChaoPlano(), inc = -16 * grau; // eixo para +x: o ponto mais baixo do anel fica do lado +x
    const fundo0 = add(assentado(plano, inc, 0.0001, comAnel()).p, rotate(fromAxisAngle(v(0, 0, 1), inc), v(0, -0.02, 0)));
    const x0 = fundo0.x + 0.0015;
    const degrau: Chao = { altura: (x) => (x > x0 ? 0.004 : 0), normal: (x) => (x > x0 ? v(-0.8, 0.6, 0) : v(0, 1, 0)) };
    const c = assentado(degrau, inc, 0.0001, comAnel());
    const k = MODELOS.afiada.contato(c, degrau)!;
    expect(k.atrito).toBe(ANEL.atrito);
    expect(k.normal).toEqual(v(0, 1, 0));
    expect(k.profundidade).toBeLessThan(0.001);
  });

  it('a profundidade é contínua na troca (máximo de duas funções contínuas)', () => {
    const chao = criarChaoPlano();
    const teta = anguloCritico();
    const a = MODELOS.afiada.contato(assentado(chao, teta - 0.001 * grau, 0.0001, comAnel()), chao)!;
    const b = MODELOS.afiada.contato(assentado(chao, teta + 0.001 * grau, 0.0001, comAnel()), chao)!;
    expect(Math.abs(b.profundidade - a.profundidade)).toBeLessThan(2e-7);
  });

  it('A2: o anel vê o chão local, não o UP do mundo: 11° contra a encosta de 3° toca; 11° a favor não', () => {
    const chao = criarChaoInclinado(Math.tan(3 * grau), 0); // sobe para +x; a normal local pende para −x
    const contra = assentado(chao, -11 * grau, 0.0001, comAnel()); // eixo para +x (rotação −z): 11° contra a normal local → 14°
    const a = assentado(chao, 11 * grau, 0.0001, comAnel()); // eixo para −x, junto da normal local: 8°
    expect(MODELOS.afiada.contato(contra, chao)!.atrito).toBe(ANEL.atrito);
    expect(MODELOS.afiada.contato(a, chao)!.atrito).toBeUndefined();
    // no plano, os mesmos 11° não tocam
    const plano = criarChaoPlano();
    expect(MODELOS.afiada.contato(assentado(plano, 11 * grau, 0.0001, comAnel()), plano)!.atrito).toBeUndefined();
  });

  it('A3: vertical (θ = 0 e θ ~ 1e-9) não dá NaN, e o contato é o do ápice', () => {
    const chao = criarChaoPlano();
    for (const inc of [0, 1e-12, 1e-9, -1e-9]) {
      const c = assentado(chao, inc, 0.0001, comAnel());
      for (let i = 0; i < 1000; i++) {
        const k = MODELOS.afiada.contato(c, chao)!;
        const todos = [k.profundidade, k.ponto.x, k.ponto.y, k.ponto.z, k.normal.x, k.normal.y, k.raioGiro, k.raioContato];
        for (const x of todos) expect(Number.isFinite(x)).toBe(true);
        expect(k.atrito).toBeUndefined();
      }
    }
  });

  it('sem apoio nenhum (corpo no ar) devolve null', () => {
    const chao = criarChaoPlano();
    const c = assentado(chao, 20 * grau, -0.01, comAnel());
    expect(MODELOS.afiada.contato(c, chao)).toBeNull();
  });
});
