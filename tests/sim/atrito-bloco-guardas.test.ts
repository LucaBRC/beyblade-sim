// claude---(f2b-ligar)
// Guardas do Newton do atrito em bloco (revisão do Codex Astra): K escalada por uma potência de 2 perto do traço
// (exata: os bits não mudam), determinante relativo e divisões guardadas, e a saída verificável. Se o resultado
// sai não finito, ou com energia na métrica de K maior que a do grampo radial, devolve o grampo radial.
// Se a guarda não dispara, os bits são os de antes (cópia do código de antes aqui embaixo).
import { describe, it, expect } from 'vitest';
import { atritoDisco, projetarDiscoK } from '../../src/sim/atrito-bloco.ts';
import type { Tangente2 } from '../../src/sim/atrito-bloco.ts';

let semente = 777;
const sorteio = () => ((semente = (semente * 16807) % 2147483647) / 2147483647);
const entre = (a: number, b: number) => a + (b - a) * sorteio();

/** cópia exata do projetarDiscoK de antes das guardas (4b042ee) */
function projetarAntes(K: Tangente2, a1: number, a2: number, r: number): [number, number] {
  if (!(r > 0)) return [0, 0];
  if (a1 * a1 + a2 * a2 <= r * r) return [a1, a2];
  const { k11, k12, k22 } = K;
  const b1 = k11 * a1 + k12 * a2, b2 = k12 * a1 + k22 * a2;
  let lo = 0, hi = Math.sqrt(b1 * b1 + b2 * b2) / r;
  let lam = 0, j1 = a1, j2 = a2;
  for (let i = 0; i < 12; i++) {
    const d11 = k11 + lam, d22 = k22 + lam, det = d11 * d22 - k12 * k12;
    j1 = (d22 * b1 - k12 * b2) / det;
    j2 = (d11 * b2 - k12 * b1) / det;
    const q = j1 * j1 + j2 * j2, nj = Math.sqrt(q);
    if (nj > r) lo = lam;
    else hi = lam;
    const y1 = (d22 * j1 - k12 * j2) / det, y2 = (d11 * j2 - k12 * j1) / det;
    const s = j1 * y1 + j2 * y2;
    let novo = lam + ((1 / r - 1 / nj) * q * nj) / s;
    if (!(novo >= lo && novo <= hi)) novo = 0.5 * (lo + hi);
    lam = novo;
  }
  const d11 = k11 + lam, d22 = k22 + lam, det = d11 * d22 - k12 * k12;
  j1 = (d22 * b1 - k12 * b2) / det;
  j2 = (d11 * b2 - k12 * b1) / det;
  const f = r / Math.sqrt(j1 * j1 + j2 * j2);
  return [j1 * f, j2 * f];
}

const finitoNoDisco = ([j1, j2]: readonly [number, number], r: number): void => {
  expect(Number.isFinite(j1) && Number.isFinite(j2)).toBe(true);
  expect(Math.sqrt(j1 * j1 + j2 * j2)).toBeLessThanOrEqual(r * (1 + 1e-12));
};
/** ½(j − a)ᵀK(j − a) */
const energia = (K: Tangente2, a1: number, a2: number, [j1, j2]: readonly [number, number]): number => {
  const d1 = j1 - a1, d2 = j2 - a2;
  return 0.5 * (K.k11 * d1 * d1 + 2 * K.k12 * d1 * d2 + K.k22 * d2 * d2);
};

describe('atrito em bloco: guardas do Newton', () => {
  it('K singular (det = 0): atritoDisco(0,0,1,1,1,1,1,1) dá número finito no disco', () => {
    finitoNoDisco(atritoDisco(0, 0, 1, 1, 1, 1, 1, 1), 1);
  });

  it('K minúscula (underflow no det): projetarDiscoK({1e-200, 0, 2e-200}, 2, 2, 1) finito, no disco e ótimo', () => {
    const K = { k11: 1e-200, k12: 0, k22: 2e-200 };
    const j = projetarDiscoK(K, 2, 2, 1);
    finitoNoDisco(j, 1);
    // é o mesmo ponto da K escalada por 1e200 (a projeção não depende da escala de K)
    const ref = projetarDiscoK({ k11: 1, k12: 0, k22: 2 }, 2, 2, 1);
    expect(Math.abs(j[0] - ref[0]) + Math.abs(j[1] - ref[1])).toBeLessThan(1e-12);
  });

  it('Newton cortado (0 a 4 iterações, condição até 10¹¹): finito, no disco e nunca pior que o grampo radial', () => {
    // medido: em 36 864 casos cortados assim nenhum saiu pior que o radial (a guarda não precisou agir); o teste fixa
    // a garantia, que vale com ou sem convergência
    for (const it of [0, 1, 2, 3, 4]) for (let i = 0; i < 400; i++) {
      const c = 10 ** entre(0, 11), t = entre(0, 3.1416), cs = Math.cos(t), sn = Math.sin(t);
      const K = { k11: cs * cs + sn * sn / c, k12: (1 - 1 / c) * cs * sn, k22: sn * sn + cs * cs / c };
      const ang = entre(0, 6.2832), m = 10 ** entre(0.01, 8), a1 = m * Math.cos(ang), a2 = m * Math.sin(ang);
      const radial: [number, number] = [a1 / Math.hypot(a1, a2), a2 / Math.hypot(a1, a2)];
      const j = projetarDiscoK(K, a1, a2, 1, it);
      finitoNoDisco(j, 1);
      expect(energia(K, a1, a2, j)).toBeLessThanOrEqual(energia(K, a1, a2, radial) * (1 + 1e-9));
    }
  });

  it('a saída cai no grampo radial quando o Newton não serve: K singular dá exatamente o radial', () => {
    expect(projetarDiscoK({ k11: 1, k12: 1, k22: 1 }, 2, 0, 1)).toEqual([1, 0]);
    expect(atritoDisco(0, 0, 1, 1, 1, 1, 1, 1)).toEqual([-1 / Math.SQRT2, -1 / Math.SQRT2]);
  });

  it('casos normais: bit a bit o de antes (10⁴ K sorteadas, condição até 10⁴, |a|/r até 10⁵)', () => {
    for (let i = 0; i < 10000; i++) {
      const l1 = 10 ** entre(0, 3), l2 = l1 * 10 ** entre(-2, 2), c = entre(-1, 1), s = Math.sqrt(1 - c * c);
      const K = { k11: l1 * c * c + l2 * s * s, k12: (l1 - l2) * c * s, k22: l1 * s * s + l2 * c * c };
      const r = 10 ** entre(-3, 0), ang = entre(0, 6.283), m = r * 10 ** entre(0, 5);
      const a1 = m * Math.cos(ang), a2 = m * Math.sin(ang);
      const novo = projetarDiscoK(K, a1, a2, r), antes = projetarAntes(K, a1, a2, r);
      expect(novo[0]).toBe(antes[0]);
      expect(novo[1]).toBe(antes[1]);
    }
  });
});
