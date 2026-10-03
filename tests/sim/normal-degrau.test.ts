// claude---(degrau-contorno)
// Degrau no contorno com as duas vizinhas a ±1,5 mm: a diferença central media a parede do degrau (8 mm em 3 mm, acima do
// teto de 60°) e a normal subia a 60°: o "dy no teto", ~40% do Σjn·|n_y| no último 0,5 s antes da saída (P × L).
import { describe, it, expect } from 'vitest';
import type { FaixaContorno } from '../../src/sim/bey-spec.ts';
import { normalNoPonto, normalNaFace, normalComInclinacao, raioNoAngulo } from '../../src/sim/contorno.ts';
import { contornoDeCilindros } from '../../src/content/contorno-bey.ts';
import { specTeste } from './apoio.ts';

const N = 64;
function faixas(y0: number, altura: number, n: number, raio: (yMeio: number) => number): FaixaContorno[] {
  return Array.from({ length: n }, (_, k) => {
    const a = y0 + k * altura, r = raio(a + altura / 2);
    return { y0: a, y1: a + altura, raios: new Array<number>(N).fill(r), materiais: new Array(N).fill('metal') };
  });
}

describe('normal num degrau do contorno', () => {
  // faixas de 1 mm de 12 a 24 mm; raio 20 mm abaixo de 18 mm e 28 mm de 18 mm para cima
  const degrau = specTeste({ contorno: faixas(0.012, 0.001, 12, (y) => (y < 0.018 ? 0.020 : 0.028)) });

  it('logo abaixo do degrau (y = 17,5 mm) a face é a do lado liso: normal horizontal', () => {
    const n = normalNoPonto(degrau, 0.0175, 0.3);
    expect(Math.abs(n.y)).toBeLessThan(1e-12);
    expect(normalNaFace(degrau, 0.0175, 0.3)).not.toBeNull();
  });

  it('logo acima do degrau (y = 18,5 mm) também', () => {
    expect(Math.abs(normalNoPonto(degrau, 0.0185, 0.3).y)).toBeLessThan(1e-12);
  });

  it('cone liso (dr/dy = −2/3): a diferença central de sempre', () => {
    const cone = specTeste({ contorno: faixas(0.012, 0.001, 12, (y) => 0.026 - (2 / 3) * (y - 0.012)) });
    const n = normalNoPonto(cone, 0.018, 0);
    // normal ∝ (1, −dr/dy, 0) = (1, 2/3, 0) em θ = 0
    expect(n.y / n.x).toBeCloseTo(2 / 3, 12);
  });

  // friso de 1 mm (o TRES do bloco.test: raio 22 nas faixas 15–16, 19–20, 23–24; 20 nas outras): a vizinha a +1,5 mm
  // e a de −1,5 mm ficam a 1 ou 2 mm conforme y (em 19,2 mm: −2 a 1 mm e +1 a 2 mm, um só íngreme, 45°); pelas
  // coladas, +2 e −2: quina, face vertical, em todo o friso
  it('friso de 1 mm (y = 19,2 / 19,5 / 19,8 mm): normal horizontal', () => {
    const tres = contornoDeCilindros(Array.from({ length: 9 }, (_, k) => {
      const y0 = 0.015 + k * 0.001;
      return { raio: k % 4 === 0 ? 0.022 : 0.02, y0, y1: y0 + 0.001, material: 'metal' as const };
    }));
    for (const y of [0.0192, 0.0195, 0.0198]) expect(Math.abs(normalNoPonto(specTeste({ contorno: tres }), y, 0.3).y)).toBeLessThan(1e-12);
  });

  // cone liso íngreme: os dois lados concordam (mesmo sinal), então a diferença central de hoje no teto de 60°, bit a
  // bit; a classificação pela distância de 1,5 mm (1 mm de um lado, 2 mm do outro) virava face rebaixada ou quina
  const faixaEm = (c: FaixaContorno[], y: number) => c.find((f) => y >= f.y0 && y < f.y1) as FaixaContorno;
  for (const [m, razoes] of [[1.4, [1.4, 1.4, Math.sqrt(3)]], [2.0, [Math.sqrt(3), Math.sqrt(3), Math.sqrt(3)]]] as const) {
    it(`cone liso dr/dy = −${m}: a normal de hoje, bit a bit`, () => {
      const c = faixas(0.012, 0.001, 12, (y) => 0.026 - m * (y - 0.012));
      const cone = specTeste({ contorno: c });
      [0.0175, 0.018, 0.0185].forEach((y, k) => {
        const rs = raioNoAngulo(faixaEm(c, y + 0.0015), 0), rd = raioNoAngulo(faixaEm(c, y - 0.0015), 0);
        const hoje = normalComInclinacao(faixaEm(c, y), 0, (rs - rd) / (2 * 0.0015));
        const n = normalNoPonto(cone, y, 0);
        expect([n.x, n.y, n.z]).toEqual([hoje.x, hoje.y, hoje.z]);
        expect(n.y / n.x).toBeCloseTo(razoes[k] as number, 3);
      });
    });
  }
});
