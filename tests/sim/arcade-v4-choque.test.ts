// claude---(atributos-v4) T1, o choque dinâmico (spec rascunhos/relatorios/balanceamento-v4.md §3.1): a força máxima do par por impacto cresce com
// μ_red·v_ap, presa em [fRef, fMax]; abertura e golpe por cima. Aqui, a função pura e o estado; as cenas (2 beys em linha) entram com a ligação nos ganchos.
import { describe, it, expect } from 'vitest';
import {
  confirmarForca, forcaCandidata, forcaDoPar, novoEstadoChoqueV4, numerosChoqueV4, PADRAO_CHOQUE_V4, rearmar, vAproximacao,
} from '../../src/regras/arcade-v4-choque.ts';

const P = PADRAO_CHOQUE_V4; // fRef 45 N, μRef 0,0216 kg, vRef = vmin 0,233 m/s, fMax 125 N, fAbertura 45 N
const M = 0.0432; // dois beys de 43,2 g: μ_red = 21,6 g = μRef

describe('T1: a força candidata do impacto', () => {
  it('(a) acima do vRef, 2× a velocidade dá ≥ 1,8× a força (até o teto)', () => {
    const f1 = forcaCandidata(P, M, M, 0.25), f2 = forcaCandidata(P, M, M, 0.5);
    expect(f2 / f1).toBeGreaterThanOrEqual(1.8);
  });
  it('(b) o par pesado pede mais na mesma velocidade, na razão de μ_red (± 10%)', () => {
    const mu = (a: number, b: number) => (a * b) / (a + b);
    const pesado = forcaCandidata(P, 0.05, 0.037, 0.4), leve = forcaCandidata(P, 0.037, 0.037, 0.4);
    const esperado = mu(0.05, 0.037) / mu(0.037, 0.037);
    expect(pesado / leve).toBeGreaterThan(esperado * 0.9);
    expect(pesado / leve).toBeLessThan(esperado * 1.1);
  });
  it('(f) abaixo do vRef (e abaixo do vmin), F = fRef: igual a hoje', () => {
    for (const v of [-0.3, 0, 0.1, 0.2, 0.232]) expect(forcaCandidata(P, M, M, v)).toBe(P.fRef);
  });
  it('(f2) sem degrau no vRef: |ΔF| ≤ 1 N entre 0,99 e 1,01·vRef com μ = μRef', () => {
    const a = forcaCandidata(P, M, M, 0.99 * P.vRef), b = forcaCandidata(P, M, M, 1.01 * P.vRef);
    expect(Math.abs(b - a)).toBeLessThanOrEqual(1);
  });
  it('o teto fMax segura o choque muito rápido', () => {
    expect(forcaCandidata(P, M, M, 3)).toBe(P.fMax);
  });
});

describe('T1: a força do par no tick (estado, abertura, golpe)', () => {
  const n = 2, chave = 0 * n + 1;
  it('(c) abertura: no 1º choque do par, ou antes de aberturaS, F ≤ fAbertura', () => {
    const e = novoEstadoChoqueV4(n), cand = forcaCandidata(P, M, M, 0.6);
    expect(cand).toBeGreaterThan(P.fAbertura);
    expect(forcaDoPar(P, e, chave, true, cand, true, 1)).toBe(P.fAbertura);
    expect(forcaDoPar(P, e, chave, true, cand, false, 1)).toBe(cand);
  });
  it('(e) golpe: F = max(F, fRef·tetoGolpe), sem multiplicar duas vezes', () => {
    const e = novoEstadoChoqueV4(n), cand = forcaCandidata(P, M, M, 0.6);
    expect(forcaDoPar(P, e, chave, true, cand, false, 3)).toBe(Math.max(cand, P.fRef * 3));
    expect(forcaDoPar(P, e, chave, true, P.fRef, false, 5)).toBe(P.fRef * 5);
  });
  it('(d2) um candidato sem disparo confirmado não fica guardado: o tick seguinte (desarmado) volta a fRef', () => {
    const e = novoEstadoChoqueV4(n), cand = forcaCandidata(P, M, M, 0.6);
    forcaDoPar(P, e, chave, true, cand, false, 1);
    confirmarForca(e, chave, cand, false);
    expect(forcaDoPar(P, e, chave, false, forcaCandidata(P, M, M, 0.1), false, 1)).toBe(P.fRef);
  });
  it('(d) com o disparo confirmado, a moagem (desarmada) usa o F guardado e não recalcula; rearmar apaga', () => {
    const e = novoEstadoChoqueV4(n), cand = forcaCandidata(P, M, M, 0.6);
    confirmarForca(e, chave, cand, true);
    for (let t = 0; t < 10; t++) expect(forcaDoPar(P, e, chave, false, forcaCandidata(P, M, M, 0.05), false, 1)).toBe(cand);
    rearmar(e, [0, 0, 0, 0]); // todos os pares armados de novo (coiceTrava = 0)
    expect(forcaDoPar(P, e, chave, false, P.fRef, false, 1)).toBe(P.fRef);
  });
  it('rearmar só apaga os pares armados', () => {
    const e = novoEstadoChoqueV4(n);
    confirmarForca(e, chave, 80, true);
    rearmar(e, [0, 3, 0, 0]);
    expect(e.forcaPar[chave]).toBe(80);
  });
});

describe('T1: o hash e a aproximação', () => {
  it('estado vazio fora do hash; com F guardado, marcado com −24', () => {
    const e = novoEstadoChoqueV4(2);
    expect(numerosChoqueV4(e)).toEqual([]);
    confirmarForca(e, 1, 80, true);
    expect(numerosChoqueV4(e)).toEqual([-24, 0, 80, 0, 0]);
  });
  it('a aproximação é a componente da velocidade relativa na linha dos centros (positiva = se aproximando)', () => {
    const p0 = { x: 0, y: 0, z: 0 }, p1 = { x: 0.05, y: 0, z: 0 };
    expect(vAproximacao({ x: 1, y: 0, z: 0 }, { x: 0, y: 0, z: 0 }, p0, p1)).toBeCloseTo(1, 12);
    expect(vAproximacao({ x: 0, y: 0, z: 1 }, { x: 0, y: 0, z: 0 }, p0, p1)).toBeCloseTo(0, 12);
    expect(vAproximacao({ x: -1, y: 0, z: 0 }, { x: 0, y: 0, z: 0 }, p0, p1)).toBeCloseTo(-1, 12);
    expect(vAproximacao({ x: 1, y: 0, z: 0 }, { x: 0, y: 0, z: 0 }, p0, p0)).toBe(0);
  });
});
