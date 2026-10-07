// claude---(atributos-v4) T1, o choque dinâmico (spec rascunhos/relatorios/balanceamento-v4.md §3.1): a força máxima do par por impacto cresce com
// μ_red·v_ap, presa em [fRef, fMax]; abertura e golpe por cima. Aqui, a função pura e o estado; as cenas (2 beys em linha) entram com a ligação nos ganchos.
import { describe, it, expect } from 'vitest';
import {
  comGolpe, confirmarForca, forcaCandidata, forcaNatural, naAbertura, novoEstadoChoqueV4, numerosChoqueV4, PADRAO_CHOQUE_V4, rearmar, vAproximacao,
} from '../../src/regras/arcade-v4-choque.ts';

const P = PADRAO_CHOQUE_V4; // fRef 45 N, μRef 0,0219 kg, vRef = vmin 0,252 m/s (medida A no v3, cfdef915), fMax 125 N, fAbertura 45 N
const M = 0.0438; // dois beys de 43,8 g: μ_red = 21,9 g = μRef

describe('T1: a força candidata do impacto', () => {
  it('(a) acima do vRef, 2× a velocidade dá ≥ 1,8× a força (até o teto)', () => {
    const f1 = forcaCandidata(P, M, M, 0.3), f2 = forcaCandidata(P, M, M, 0.6);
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
    for (const v of [-0.3, 0, 0.1, 0.2, 0.251]) expect(forcaCandidata(P, M, M, v)).toBe(P.fRef);
  });
  it('(f2) sem degrau no vRef: |ΔF| ≤ 1 N entre 0,99 e 1,01·vRef com μ = μRef', () => {
    const a = forcaCandidata(P, M, M, 0.99 * P.vRef), b = forcaCandidata(P, M, M, 1.01 * P.vRef);
    expect(Math.abs(b - a)).toBeLessThanOrEqual(1);
  });
  it('o piso fRef: o par leve 37 × 37 g a 0,26 m/s (que daria ~39 N) fica em 45 N, nunca abaixo de hoje', () => {
    const cru = (P.fRef * ((0.037 * 0.037) / 0.074 / P.muRef) * 0.26) / P.vRef;
    expect(cru).toBeLessThan(P.fRef);
    expect(forcaCandidata(P, 0.037, 0.037, 0.26)).toBe(P.fRef);
    for (const v of [0.252, 0.3, 0.5, 1, 3]) expect(forcaCandidata(P, 0.03, 0.03, v)).toBeGreaterThanOrEqual(P.fRef);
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
    expect(forcaNatural(P, e, chave, true, cand, true)).toBe(P.fAbertura);
    expect(forcaNatural(P, e, chave, true, cand, false)).toBe(cand);
  });
  it('(e) golpe: F = max(F, fRef·tetoGolpe), sem multiplicar duas vezes', () => {
    const e = novoEstadoChoqueV4(n), cand = forcaCandidata(P, M, M, 0.6);
    expect(comGolpe(P, forcaNatural(P, e, chave, true, cand, false), 3)).toBe(Math.max(cand, P.fRef * 3));
    expect(comGolpe(P, P.fRef, 5)).toBe(P.fRef * 5);
    expect(comGolpe(P, 80, 1)).toBe(80);
  });
  it('(d2) um candidato sem disparo confirmado não fica guardado: o tick seguinte (desarmado) volta a fRef', () => {
    const e = novoEstadoChoqueV4(n), cand = forcaCandidata(P, M, M, 0.6);
    forcaNatural(P, e, chave, true, cand, false);
    confirmarForca(e, chave, cand, false);
    expect(forcaNatural(P, e, chave, false, forcaCandidata(P, M, M, 0.1), false)).toBe(P.fRef);
  });
  it('(d) com o disparo confirmado, a moagem (desarmada) usa o F guardado e não recalcula; rearmar apaga', () => {
    const e = novoEstadoChoqueV4(n), cand = forcaCandidata(P, M, M, 0.6);
    confirmarForca(e, chave, cand, true);
    for (let t = 0; t < 10; t++) expect(forcaNatural(P, e, chave, false, forcaCandidata(P, M, M, 0.05), false)).toBe(cand);
    rearmar(e, [0, 0, 0, 0]); // todos os pares armados de novo (coiceTrava = 0)
    expect(forcaNatural(P, e, chave, false, P.fRef, false)).toBe(P.fRef);
  });
  it('moagem depois da abertura: guardar a força natural mantém fAbertura (o choqueFeito fechado não libera a moagem a 125 N)', () => {
    const e = novoEstadoChoqueV4(n), cand = forcaCandidata(P, M, M, 1);
    expect(cand).toBe(P.fMax);
    const natural = forcaNatural(P, e, chave, true, cand, true); // 1º choque do par
    confirmarForca(e, chave, natural, true);
    // ticks seguintes: desarmado e já fora da abertura (choqueFeito fechou)
    for (let t = 0; t < 5; t++) expect(forcaNatural(P, e, chave, false, cand, false)).toBe(P.fAbertura);
  });
  it('moagem depois de uma Investida: o F guardado é o natural, sem o golpe (não segue a 135 N)', () => {
    const e = novoEstadoChoqueV4(n), cand = forcaCandidata(P, M, M, 0.4);
    const natural = forcaNatural(P, e, chave, true, cand, false), teto = comGolpe(P, natural, 3);
    expect(teto).toBe(P.fRef * 3);
    confirmarForca(e, chave, natural, true);
    // a janela da Investida acabou: tetoGolpe 1
    expect(comGolpe(P, forcaNatural(P, e, chave, false, cand, false), 1)).toBe(cand);
    expect(cand).toBeLessThan(P.fRef * 3);
  });
  it('soPrimeiroTick = 1: o F vale só no 1º tick do impacto; a moagem volta ao fRef mesmo com o F guardado', () => {
    const P1 = { ...P, soPrimeiroTick: 1 }, e = novoEstadoChoqueV4(n), cand = forcaCandidata(P1, M, M, 0.6);
    expect(forcaNatural(P1, e, chave, true, cand, false)).toBe(cand);
    confirmarForca(e, chave, cand, true);
    expect(forcaNatural(P1, e, chave, false, cand, false)).toBe(P1.fRef);
    expect(forcaNatural(P, e, chave, false, cand, false)).toBe(cand); // desligado: a moagem segue com o guardado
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
    expect(numerosChoqueV4(e)).toEqual([-24, 0, 80, 0, 0, 0, 1, 0, 0]);
    rearmar(e, [0, 0, 0, 0]); // o F some, o primeiroPar fica: o estado segue no hash
    expect(numerosChoqueV4(e)).toEqual([-24, 0, 0, 0, 0, 0, 1, 0, 0]);
  });
  it('a abertura é por par: até o 1º disparo confirmado dele, ou antes de aberturaS; não volta com o rearme', () => {
    const e = novoEstadoChoqueV4(2), P3 = { ...P, aberturaS: 3 };
    expect(naAbertura(P, e, 1, 10)).toBe(true);
    confirmarForca(e, 1, 45, false);
    expect(naAbertura(P, e, 1, 10)).toBe(true);
    confirmarForca(e, 1, 45, true);
    expect(naAbertura(P, e, 1, 10)).toBe(false);
    expect(naAbertura(P, e, 2, 10)).toBe(true); // o outro par segue na abertura
    expect(naAbertura(P3, e, 1, 2.9)).toBe(true);
    rearmar(e, [0, 0, 0, 0]);
    expect(naAbertura(P, e, 1, 10)).toBe(false);
  });
  it('a aproximação é a componente da velocidade relativa na linha dos centros (positiva = se aproximando)', () => {
    const p0 = { x: 0, y: 0, z: 0 }, p1 = { x: 0.05, y: 0, z: 0 };
    expect(vAproximacao({ x: 1, y: 0, z: 0 }, { x: 0, y: 0, z: 0 }, p0, p1)).toBeCloseTo(1, 12);
    expect(vAproximacao({ x: 0, y: 0, z: 1 }, { x: 0, y: 0, z: 0 }, p0, p1)).toBeCloseTo(0, 12);
    expect(vAproximacao({ x: -1, y: 0, z: 0 }, { x: 0, y: 0, z: 0 }, p0, p1)).toBeCloseTo(-1, 12);
    expect(vAproximacao({ x: 1, y: 0, z: 0 }, { x: 0, y: 0, z: 0 }, p0, p0)).toBe(0);
  });
});
